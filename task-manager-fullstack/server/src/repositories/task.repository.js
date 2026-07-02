import { query } from "../db/pool.js";

/**
 * Data access for tasks. Every query is scoped by `user_id`, so a user can only
 * ever see or change their own tasks: a task belonging to someone else simply
 * does not match and reads as "not found". All SQL is parameterised.
 *
 * Column aliases return camelCase keys (dueDate, createdAt ...) so the API shape
 * matches the task-manager-sst project. `user_id` is never exposed.
 */

const COLS = `id, title, description, status, priority,
              due_date AS "dueDate", created_at AS "createdAt", updated_at AS "updatedAt"`;

export const taskRepository = {
  /** Returns a page of the user's tasks plus the total count (for pagination). */
  async list(userId, { limit, offset }) {
    const { rows } = await query(
      `SELECT ${COLS}, COUNT(*) OVER() AS total
         FROM tasks
        WHERE user_id = $1
        ORDER BY created_at DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );
    const total = rows.length > 0 ? Number(rows[0].total) : 0;
    const items = rows.map(({ total: _t, ...task }) => task);
    return { items, total };
  },

  async getById(userId, id) {
    const { rows } = await query(
      `SELECT ${COLS} FROM tasks WHERE id = $1 AND user_id = $2`,
      [id, userId],
    );
    return rows[0] ?? null;
  },

  async create(userId, { title, description, status, priority, dueDate }) {
    const { rows } = await query(
      `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COLS}`,
      [userId, title, description, status, priority, dueDate],
    );
    return rows[0];
  },

  /** Full update of mutable fields. Returns null if the task is not the user's. */
  async update(userId, id, { title, description, status, priority, dueDate }) {
    const { rows } = await query(
      `UPDATE tasks
          SET title = $3, description = $4, status = $5, priority = $6,
              due_date = $7, updated_at = now()
        WHERE id = $1 AND user_id = $2
      RETURNING ${COLS}`,
      [id, userId, title, description, status, priority, dueDate],
    );
    return rows[0] ?? null;
  },

  async remove(userId, id) {
    const { rows } = await query(
      `DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING ${COLS}`,
      [id, userId],
    );
    return rows[0] ?? null;
  },
};
