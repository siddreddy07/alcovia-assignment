// Every reply from our service uses one of these two shapes.

export const ok = (data) => ({ ok: true, data });

export const fail = (code, message) => ({ ok: false, error: { code, message } });

// The allowed error codes, and the HTTP status each one is sent with.
export const STATUS_FOR_CODE = {
  forbidden: 403,
  not_found: 404,
  invalid_request: 400,
  needs_clarification: 422,
};

// Throw this anywhere in a tool. The error handler turns it into a proper reply.
// Example: throw new ToolError('forbidden', 'You cannot view this student.');
export class ToolError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
