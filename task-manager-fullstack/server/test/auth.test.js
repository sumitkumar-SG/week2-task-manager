import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { startTestServer, resetDb, endPool, api } from "./helpers.js";
import { pool } from "../src/db/pool.js";

let server;
before(async () => {
  server = await startTestServer();
});
after(async () => {
  await server.close();
  await endPool();
});
beforeEach(resetDb);

const base = () => server.baseUrl;

test("register creates a user and returns a token (no password_hash)", async () => {
  const { status, body } = await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "alice@example.com", password: "password123" },
  });

  assert.equal(status, 201);
  assert.ok(body.data.token, "expected a JWT");
  assert.equal(body.data.user.email, "alice@example.com");
  assert.equal(body.data.user.password_hash, undefined);
  assert.equal(body.data.user.passwordHash, undefined);
});

test("register stores a bcrypt hash, never the plaintext password", async () => {
  await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "bob@example.com", password: "password123" },
  });

  const { rows } = await pool.query("SELECT password_hash FROM users WHERE email = $1", [
    "bob@example.com",
  ]);
  assert.notEqual(rows[0].password_hash, "password123");
  assert.match(rows[0].password_hash, /^\$2[aby]\$/); // bcrypt hash prefix
});

test("register normalises email to lowercase", async () => {
  const { body } = await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "MixedCase@Example.com", password: "password123" },
  });
  assert.equal(body.data.user.email, "mixedcase@example.com");
});

test("duplicate email is rejected with 409", async () => {
  const payload = { email: "dupe@example.com", password: "password123" };
  await api(base(), "/api/auth/register", { method: "POST", body: payload });
  const { status } = await api(base(), "/api/auth/register", { method: "POST", body: payload });
  assert.equal(status, 409);
});

test("invalid email and short password are rejected with 400", async () => {
  const bad1 = await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "not-an-email", password: "password123" },
  });
  assert.equal(bad1.status, 400);

  const bad2 = await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "ok@example.com", password: "short" },
  });
  assert.equal(bad2.status, 400);
});

test("login succeeds with correct credentials", async () => {
  await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "carol@example.com", password: "password123" },
  });
  const { status, body } = await api(base(), "/api/auth/login", {
    method: "POST",
    body: { email: "carol@example.com", password: "password123" },
  });
  assert.equal(status, 200);
  assert.ok(body.data.token);
});

test("login with wrong password or unknown email returns a generic 401", async () => {
  await api(base(), "/api/auth/register", {
    method: "POST",
    body: { email: "dan@example.com", password: "password123" },
  });

  const wrongPw = await api(base(), "/api/auth/login", {
    method: "POST",
    body: { email: "dan@example.com", password: "wrongpassword" },
  });
  const unknown = await api(base(), "/api/auth/login", {
    method: "POST",
    body: { email: "nobody@example.com", password: "password123" },
  });

  assert.equal(wrongPw.status, 401);
  assert.equal(unknown.status, 401);
  // Same message for both, so an attacker cannot tell which failed.
  assert.equal(wrongPw.body.error.message, unknown.body.error.message);
});

test("/api/auth/me requires a valid token", async () => {
  const { token } = (
    await api(base(), "/api/auth/register", {
      method: "POST",
      body: { email: "erin@example.com", password: "password123" },
    })
  ).body.data;

  const noToken = await api(base(), "/api/auth/me");
  assert.equal(noToken.status, 401);

  const withToken = await api(base(), "/api/auth/me", { token });
  assert.equal(withToken.status, 200);
  assert.equal(withToken.body.data.email, "erin@example.com");
});
