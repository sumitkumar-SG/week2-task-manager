import { HttpError } from "../lib/http-error.js";
import { errorBody } from "../lib/response.js";

/**
 * Global error handler (must be the LAST middleware, and must keep all four
 * args so Express treats it as an error handler).
 *
 * Known HttpErrors map to their own status and message. Everything else is an
 * unexpected failure: it is logged server-side and returned as a generic 500 so
 * internal details (stack traces, SQL text) never reach the client.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json(errorBody(err.message));
  }

  // Malformed JSON body from express.json()
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json(errorBody("Request body must be valid JSON"));
  }

  console.error("Unexpected error:", err);
  return res.status(500).json(errorBody("Internal server error"));
}

/** 404 for unmatched routes. Mounted just before the error handler. */
export function notFoundHandler(_req, res) {
  res.status(404).json(errorBody("Route not found"));
}
