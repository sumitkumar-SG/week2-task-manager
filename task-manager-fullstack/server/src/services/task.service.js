import { taskRepository } from "../repositories/task.repository.js";
import { badRequest, notFound } from "../lib/http-error.js";

/**
 * Task business logic: validation, defaults and per-user access. The repository
 * is already user-scoped, so "not owned" and "does not exist" both surface as a
 * 404 (which also avoids revealing that another user's task exists).
 */

export const STATUSES = ["todo", "in_progress", "done"];
export const PRIORITIES = ["low", "medium", "high"];

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const MAX_TITLE = 200;
const MAX_DESCRIPTION = 2000;

/** Validate + normalise client input for create (POST) and update (PUT). */
function validateTaskInput(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw badRequest("Request body must be a JSON object");
  }
  const { title, description, status, priority, dueDate } = input;

  if (typeof title !== "string" || title.trim() === "") {
    throw badRequest("title is required and must be a non-empty string");
  }
  if (title.length > MAX_TITLE) {
    throw badRequest(`title must be at most ${MAX_TITLE} characters`);
  }
  if (description !== undefined && description !== null && typeof description !== "string") {
    throw badRequest("description must be a string");
  }
  if (typeof description === "string" && description.length > MAX_DESCRIPTION) {
    throw badRequest(`description must be at most ${MAX_DESCRIPTION} characters`);
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    throw badRequest(`status must be one of: ${STATUSES.join(", ")}`);
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    throw badRequest(`priority must be one of: ${PRIORITIES.join(", ")}`);
  }

  let normalisedDueDate = null;
  if (dueDate !== undefined && dueDate !== null && dueDate !== "") {
    if (typeof dueDate !== "string" || Number.isNaN(Date.parse(dueDate))) {
      throw badRequest("dueDate must be a valid ISO date string");
    }
    normalisedDueDate = new Date(dueDate).toISOString();
  }

  return {
    title: title.trim(),
    description: typeof description === "string" ? description : "",
    status: status ?? "todo",
    priority: priority ?? "medium",
    dueDate: normalisedDueDate,
  };
}

/** Parse + clamp pagination params from the query string. */
function parsePagination(queryParams = {}) {
  const { limit: rawLimit, offset: rawOffset } = queryParams;

  let limit = DEFAULT_LIMIT;
  if (rawLimit !== undefined && rawLimit !== "") {
    const n = Number(rawLimit);
    if (!Number.isInteger(n) || n < 1) throw badRequest("limit must be a positive integer");
    limit = Math.min(n, MAX_LIMIT);
  }

  let offset = 0;
  if (rawOffset !== undefined && rawOffset !== "") {
    const n = Number(rawOffset);
    if (!Number.isInteger(n) || n < 0) throw badRequest("offset must be a non-negative integer");
    offset = n;
  }

  return { limit, offset };
}

export const taskService = {
  async list(userId, queryParams) {
    const { limit, offset } = parsePagination(queryParams);
    const { items, total } = await taskRepository.list(userId, { limit, offset });
    return {
      items,
      pagination: { limit, offset, total, hasMore: offset + items.length < total },
    };
  },

  async getById(userId, id) {
    const task = await taskRepository.getById(userId, id);
    if (!task) throw notFound(`Task '${id}' not found`);
    return task;
  },

  async create(userId, input) {
    const fields = validateTaskInput(input);
    return taskRepository.create(userId, fields);
  },

  async update(userId, id, input) {
    const fields = validateTaskInput(input);
    const updated = await taskRepository.update(userId, id, fields);
    if (!updated) throw notFound(`Task '${id}' not found`);
    return updated;
  },

  async remove(userId, id) {
    const removed = await taskRepository.remove(userId, id);
    if (!removed) throw notFound(`Task '${id}' not found`);
    return removed;
  },
};
