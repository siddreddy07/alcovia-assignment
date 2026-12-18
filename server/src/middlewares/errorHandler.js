import { fail, STATUS_FOR_CODE, ToolError } from '../helpers/response.js';

// For any URL we do not have.
export function notFoundHandler(req, res) {
  res.status(404).json(fail('not_found', `No such endpoint: ${req.method} ${req.path}`));
}

// The one place where every error becomes a clean reply. Nothing ever crashes with a stack trace.
// Express calls this when it sees the 4 arguments, so keep `next` even though it is unused.
export function errorHandler(err, req, res, next) {
  // A tool refused on purpose (forbidden, not_found, ...)
  if (err instanceof ToolError) {
    return res.status(STATUS_FOR_CODE[err.code] ?? 400).json(fail(err.code, err.message));
  }

  // The request body was not valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json(fail('invalid_request', 'The request body is not valid JSON.'));
  }

  // Other problems with the request body (for example, it is too large)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json(fail('invalid_request', 'The request body could not be read.'));
  }

  // A real bug on our side. Log it for us, tell the caller nothing private.
  // Only four error codes are allowed, so status 500 is what marks this as our fault.
  if (!err.alreadyLogged) console.error(err);
  return res.status(500).json(fail('invalid_request', 'Something went wrong on the server. Do not retry.'));
}
