import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { config } from "../config/env.js";
import { userRepository } from "../repositories/user.repository.js";
import { badRequest, unauthorized, conflict } from "../lib/http-error.js";

/**
 * Authentication business logic.
 *
 * Security notes:
 * - Passwords are hashed with bcrypt (cost factor from config) and the hash is
 *   never returned to callers.
 * - Login uses a single generic error for both "no such user" and "wrong
 *   password" to avoid user enumeration.
 * - JWTs are signed with the app secret and carry only the user id (`sub`) and
 *   email, with a short expiry.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function validateCredentials(email, password) {
  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    throw badRequest("A valid email is required");
  }
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
}

function issueToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

export const authService = {
  async register({ email, password }) {
    validateCredentials(email, password);
    const normalisedEmail = email.trim().toLowerCase();

    if (await userRepository.findByEmail(normalisedEmail)) {
      throw conflict("An account with that email already exists");
    }

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    const user = await userRepository.create({ email: normalisedEmail, passwordHash });
    return { token: issueToken(user), user };
  },

  async login({ email, password }) {
    // Validate shape but return a generic error on any credential failure.
    if (typeof email !== "string" || typeof password !== "string") {
      throw unauthorized("Invalid email or password");
    }
    const normalisedEmail = email.trim().toLowerCase();

    const record = await userRepository.findByEmail(normalisedEmail);
    if (!record) throw unauthorized("Invalid email or password");

    const ok = await bcrypt.compare(password, record.password_hash);
    if (!ok) throw unauthorized("Invalid email or password");

    const user = { id: record.id, email: record.email, created_at: record.created_at };
    return { token: issueToken(user), user };
  },

  async getById(id) {
    return userRepository.findById(id);
  },
};
