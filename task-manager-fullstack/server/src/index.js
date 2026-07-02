import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { migrate } from "./db/migrate.js";
import { pool } from "./db/pool.js";

/**
 * Server entry point. Ensures the schema exists, then starts listening.
 * Running migrations on boot keeps local dev and simple deployments in sync;
 * for stricter setups you would run `npm run migrate` as a separate release step.
 */
async function start() {
  await migrate();

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(`Task Manager API running at http://localhost:${config.port}`);
  });

  // Graceful shutdown so the pool closes cleanly.
  const shutdown = async () => {
    server.close();
    await pool.end();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
