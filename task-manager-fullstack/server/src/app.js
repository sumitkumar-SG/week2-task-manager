import express from "express";
import cors from "cors";

import { config } from "./config/env.js";
import { authRoutes } from "./routes/auth.routes.js";
import { taskRoutes } from "./routes/task.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";

/**
 * Builds the Express app. Kept separate from `index.js` (which starts the
 * server) so tests can import the app without binding a port.
 */
export function createApp() {
  const app = express();

  // CORS locked to the known client origin instead of a wildcard.
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json());

  // Lightweight liveness check (handy for deploy platforms).
  app.get("/api/health", (_req, res) => res.json({ data: { status: "ok" } }));

  app.use("/api/auth", authRoutes);
  app.use("/api/tasks", taskRoutes);

  // 404 for anything unmatched, then the global error handler (must be last).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
