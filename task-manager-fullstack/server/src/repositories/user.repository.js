import { query } from "../db/pool.js";

/**
 * Data access for users. All SQL is parameterised ($1, $2 ...) so values are
 * never concatenated into the query string, which prevents SQL injection.
 *
 * `password_hash` is only ever returned by `findByEmail` (needed for login
 * comparison); the public-facing shape excludes it.
 */

const PUBLIC_COLUMNS = "id, email, created_at";

export const userRepository = {
  async create({ email, passwordHash }) {
    const { rows } = await query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       RETURNING ${PUBLIC_COLUMNS}`,
      [email, passwordHash],
    );
    return rows[0];
  },

  /** Includes password_hash, for login verification only. */
  async findByEmail(email) {
    const { rows } = await query(
      `SELECT id, email, password_hash, created_at FROM users WHERE email = $1`,
      [email],
    );
    return rows[0] ?? null;
  },

  async findById(id) {
    const { rows } = await query(
      `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
      [id],
    );
    return rows[0] ?? null;
  },
};
