import { ToolError } from './response.js';

// Called from the catch block of every service.
// We log who called which tool and what went wrong. We never log the args,
// because they can hold private text (feedback, summaries).
export function logToolError(toolName, caller, error) {
  const who = `tool=${toolName} caller=${caller.id} role=${caller.role}`;

  if (error instanceof ToolError) {
    // A refusal we made on purpose (forbidden, invalid_request, ...)
    console.warn(`[refused] ${who} code=${error.code} message="${error.message}"`);
  } else {
    // A real bug: print the full error so we can fix it
    console.error(`[error] ${who}`, error);
  }

  // Tells the error handler not to print the same error a second time
  error.alreadyLogged = true;
}
