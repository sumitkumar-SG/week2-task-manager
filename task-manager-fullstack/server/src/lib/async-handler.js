/**
 * Wraps an async Express handler so any rejected promise is forwarded to the
 * global error handler via `next(err)`. Without this, a thrown error inside an
 * async handler would become an unhandled rejection instead of a clean HTTP
 * response. This is the backbone of the "async/await + try-catch" requirement:
 * handlers can `throw` freely and errors are centralised.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
