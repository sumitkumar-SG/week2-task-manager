/**
 * An Error carrying an HTTP status code. Services throw these for expected
 * failures; the global error handler turns them into clean JSON responses.
 * Anything that is NOT an HttpError is treated as an unexpected 500, so internal
 * details never leak to clients.
 */
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
  }
}

export const badRequest = (message) => new HttpError(400, message);
export const unauthorized = (message = "Unauthorized") => new HttpError(401, message);
export const forbidden = (message = "Forbidden") => new HttpError(403, message);
export const notFound = (message = "Not found") => new HttpError(404, message);
export const conflict = (message) => new HttpError(409, message);
