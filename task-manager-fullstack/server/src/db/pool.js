import pg from "pg";

import { config } from "../config/env.js";

/**
 * A single shared connection pool for the whole app. `pg` queues queries onto
 * pooled connections, so importing this module gives every repository the same
 * pool rather than opening a connection per query.
 *
 * Many managed Postgres providers (Render, Railway, Neon, ...) require TLS. Set
 * `DATABASE_SSL=true` in those environments; local Postgres needs no SSL.
 */
const useSsl = process.env.DATABASE_SSL === "true";

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

/** Thin helper so repositories can `import { query }` and pass params safely. */
export const query = (text, params) => pool.query(text, params);
