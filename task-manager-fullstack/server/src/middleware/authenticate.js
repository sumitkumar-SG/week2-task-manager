import jwt from "jsonwebtoken";

import { config } from "../config/env.js";
import { unauthorized } from "../lib/http-error.js";

/**
 * Authentication middleware.
 *
 * Expects an `Authorization: Bearer <token>` header, verifies the JWT signature
 * and expiry with our secret, and attaches the decoded identity to `req.user`.
 * Any missing/invalid/expired token results in a 401 (thrown, then handled by
 * the global error handler). Protected routes mount this before their handlers.
 */
export function authenticate(req, _res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(unauthorized("Missing or malformed Authorization header"));
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    // Do not distinguish expired vs invalid to avoid leaking token details.
    return next(unauthorized("Invalid or expired token"));
  }
}
