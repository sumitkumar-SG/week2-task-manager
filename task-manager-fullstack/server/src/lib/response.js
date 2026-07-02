/**
 * Response envelope helpers, mirrored from the task-manager-sst project so both
 * codebases speak the same contract:
 *   success -> { data: <payload> }
 *   error   -> { error: { message: <string> } }
 *
 * Controllers call `sendData`; the global error handler builds error bodies.
 */
export const sendData = (res, statusCode, data) => res.status(statusCode).json({ data });

export const errorBody = (message) => ({ error: { message } });
