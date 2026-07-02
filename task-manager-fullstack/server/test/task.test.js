import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { startTestServer, resetDb, endPool, api, registerUser } from "./helpers.js";

let server;
let alice; // { token, user }
let bob;

before(async () => {
  server = await startTestServer();
});
after(async () => {
  await server.close();
  await endPool();
});
beforeEach(async () => {
  await resetDb();
  // Fresh users each test so tokens match existing rows (FK integrity).
  alice = await registerUser(server.baseUrl, "alice@example.com");
  bob = await registerUser(server.baseUrl, "bob@example.com");
});

const base = () => server.baseUrl;
const createTask = (token, body) => api(base(), "/api/tasks", { method: "POST", token, body });

test("requires authentication", async () => {
  const { status } = await api(base(), "/api/tasks");
  assert.equal(status, 401);
});

test("creates a task with defaults applied", async () => {
  const { status, body } = await createTask(alice.token, { title: "Write report" });
  assert.equal(status, 201);
  assert.equal(body.data.title, "Write report");
  assert.equal(body.data.description, "");
  assert.equal(body.data.status, "todo");
  assert.equal(body.data.priority, "medium");
  assert.equal(body.data.dueDate, null);
  assert.ok(body.data.createdAt);
});

test("honours provided fields including dueDate", async () => {
  const { body } = await createTask(alice.token, {
    title: "Ship",
    description: "ship it",
    status: "in_progress",
    priority: "high",
    dueDate: "2026-08-01",
  });
  assert.equal(body.data.status, "in_progress");
  assert.equal(body.data.priority, "high");
  assert.equal(body.data.dueDate, new Date("2026-08-01").toISOString());
});

test("rejects invalid input with 400", async () => {
  assert.equal((await createTask(alice.token, {})).status, 400);
  assert.equal((await createTask(alice.token, { title: "x", status: "nope" })).status, 400);
  assert.equal((await createTask(alice.token, { title: "x", dueDate: "bad" })).status, 400);
});

test("lists only the caller's tasks", async () => {
  await createTask(alice.token, { title: "Alice task" });
  await createTask(bob.token, { title: "Bob task" });

  const aliceList = await api(base(), "/api/tasks", { token: alice.token });
  assert.equal(aliceList.body.data.items.length, 1);
  assert.equal(aliceList.body.data.items[0].title, "Alice task");
});

test("paginates with limit + offset and reports total/hasMore", async () => {
  for (const t of ["a", "b", "c"]) await createTask(alice.token, { title: t });

  const page1 = await api(base(), "/api/tasks?limit=2&offset=0", { token: alice.token });
  assert.equal(page1.body.data.items.length, 2);
  assert.equal(page1.body.data.pagination.total, 3);
  assert.equal(page1.body.data.pagination.hasMore, true);

  const page2 = await api(base(), "/api/tasks?limit=2&offset=2", { token: alice.token });
  assert.equal(page2.body.data.items.length, 1);
  assert.equal(page2.body.data.pagination.hasMore, false);
});

test("rejects an invalid limit", async () => {
  const { status } = await api(base(), "/api/tasks?limit=abc", { token: alice.token });
  assert.equal(status, 400);
});

test("get/update/delete of another user's task returns 404 (isolation)", async () => {
  const created = (await createTask(alice.token, { title: "Alice private" })).body.data;
  const id = created.id;

  const bobGet = await api(base(), `/api/tasks/${id}`, { token: bob.token });
  assert.equal(bobGet.status, 404);

  const bobUpdate = await api(base(), `/api/tasks/${id}`, {
    method: "PUT",
    token: bob.token,
    body: { title: "hijack" },
  });
  assert.equal(bobUpdate.status, 404);

  const bobDelete = await api(base(), `/api/tasks/${id}`, { method: "DELETE", token: bob.token });
  assert.equal(bobDelete.status, 404);

  // Alice's task is untouched.
  const aliceGet = await api(base(), `/api/tasks/${id}`, { token: alice.token });
  assert.equal(aliceGet.status, 200);
  assert.equal(aliceGet.body.data.title, "Alice private");
});

test("updates own task, preserving createdAt and bumping updatedAt", async () => {
  const created = (await createTask(alice.token, { title: "Old" })).body.data;
  await new Promise((r) => setTimeout(r, 5));

  const updated = await api(base(), `/api/tasks/${created.id}`, {
    method: "PUT",
    token: alice.token,
    body: { title: "New", status: "done" },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.title, "New");
  assert.equal(updated.body.data.status, "done");
  assert.equal(updated.body.data.createdAt, created.createdAt);
  assert.notEqual(updated.body.data.updatedAt, created.updatedAt);
});

test("deletes own task, then 404 on repeat", async () => {
  const created = (await createTask(alice.token, { title: "Delete me" })).body.data;

  const del = await api(base(), `/api/tasks/${created.id}`, { method: "DELETE", token: alice.token });
  assert.equal(del.status, 200);
  assert.equal(del.body.data.id, created.id);

  const again = await api(base(), `/api/tasks/${created.id}`, { method: "DELETE", token: alice.token });
  assert.equal(again.status, 404);
});
