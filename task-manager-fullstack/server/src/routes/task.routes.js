import { Router } from "express";

import { taskController } from "../controllers/task.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { asyncHandler } from "../lib/async-handler.js";

export const taskRoutes = Router();

// Every task route requires a valid JWT.
taskRoutes.use(authenticate);

taskRoutes.get("/", asyncHandler(taskController.list));
taskRoutes.post("/", asyncHandler(taskController.create));
taskRoutes.get("/:id", asyncHandler(taskController.get));
taskRoutes.put("/:id", asyncHandler(taskController.update));
taskRoutes.delete("/:id", asyncHandler(taskController.remove));
