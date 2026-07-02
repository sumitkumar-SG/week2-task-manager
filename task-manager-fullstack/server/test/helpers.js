import { createApp } from "../src/app.js";
import { pool } from "../src/db/pool.js";
import { migrate } from "../src/db/migrate.js";

/**
 * Test helpers. Requires NODE_ENV=test so config uses TEST_DATABASE_URL (set by
 * the `npm test` script). Starts the real app on an ephemeral port and drives it
 * over HTTP with the built-in fetch, so tests exercise the full stack including
 * middleware and the global error handler.
 */

export async function startTestServer() {
  await migrate();
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    async close() {
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

export async function resetDb() {
  await pool.query("TRUNCATE tasks, users RESTART IDENTITY CASCADE");
}

export async function endPool() {
  await pool.end();
}

/** JSON fetch wrapper: serialises the body and parses the response. */
export async function api(baseUrl, path, { method = "GET", token, body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, body: json };
}

/** Register a user and return { token, user }. */
export async function registerUser(baseUrl, email, password = "password123") {
  const { body } = await api(baseUrl, "/api/auth/register", {
    method: "POST",
    body: { email, password },
  });
  return body.data;
}
