import { pool } from "./pool.js";
import { config } from "../config/env.js";

/**
 * Idempotent schema migration. Safe to run repeatedly (all `IF NOT EXISTS`), so
 * it doubles as "ensure the schema is present" on deploy and in tests.
 *
 *   npm run migrate        # dev database
 *   npm run migrate:test   # test database (NODE_ENV=test)
 */
const SQL = `
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'todo'   CHECK (status   IN ('todo','in_progress','done')),
  priority    TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  due_date    TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tasks are always queried per-user and newest-first.
CREATE INDEX IF NOT EXISTS idx_tasks_user_created ON tasks (user_id, created_at DESC, id DESC);
`;

export async function migrate() {
  await pool.query(SQL);
}

// Allow running directly: `node src/db/migrate.js`
if (import.meta.url === `file://${process.argv[1]}`) {
  migrate()
    .then(() => {
      console.log(`Migration complete (${config.isTest ? "test" : "dev"} database).`);
      return pool.end();
    })
    .catch((err) => {
      console.error("Migration failed:", err.message);
      process.exit(1);
    });
}
