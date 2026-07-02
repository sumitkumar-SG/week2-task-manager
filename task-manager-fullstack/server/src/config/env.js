import "dotenv/config";

/**
 * Centralised, validated configuration.
 *
 * Everything the app needs from the environment is read and checked here, once,
 * so the rest of the code imports typed-ish values instead of touching
 * `process.env` directly. Missing required values fail fast at startup rather
 * than surfacing as confusing runtime errors later.
 *
 * In test mode (`NODE_ENV=test`) the separate TEST_DATABASE_URL is used so the
 * suite never touches development data.
 */

const isTest = process.env.NODE_ENV === "test";

function required(name, value) {
  if (!value || value.trim() === "") {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Copy server/.env.example to server/.env and fill it in.`,
    );
  }
  return value;
}

const databaseUrl = isTest
  ? required("TEST_DATABASE_URL", process.env.TEST_DATABASE_URL)
  : required("DATABASE_URL", process.env.DATABASE_URL);

export const config = {
  isTest,
  port: Number(process.env.PORT) || 3001,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  databaseUrl,
  jwtSecret: required("JWT_SECRET", process.env.JWT_SECRET),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
  bcryptRounds: 12,
};
