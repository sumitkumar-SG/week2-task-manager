import { taskService } from "../services/task.service.js";
import { sendData } from "../lib/response.js";

/**
 * Task controller. `req.user.id` comes from the authenticate middleware, so
 * every call is automatically scoped to the logged-in user.
 */
export const taskController = {
  async list(req, res) {
    const result = await taskService.list(req.user.id, req.query);
    sendData(res, 200, result);
  },

  async get(req, res) {
    const task = await taskService.getById(req.user.id, req.params.id);
    sendData(res, 200, task);
  },

  async create(req, res) {
    const task = await taskService.create(req.user.id, req.body ?? {});
    sendData(res, 201, task);
  },

  async update(req, res) {
    const task = await taskService.update(req.user.id, req.params.id, req.body ?? {});
    sendData(res, 200, task);
  },

  async remove(req, res) {
    const task = await taskService.remove(req.user.id, req.params.id);
    sendData(res, 200, task);
  },
};
