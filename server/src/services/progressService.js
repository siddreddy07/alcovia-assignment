import { getDb } from '../store/store.js';
import { requireStudentAccess } from '../auth/access.js';
import { toIsoDate } from '../helpers/dates.js';
import { ToolError } from '../helpers/response.js';
import { logToolError } from '../helpers/logger.js';

// Reads an optional "from" / "to" date. Wrong format gives a clear error.
function readDateArg(value, fieldName) {
  if (value === undefined || value === '') return null;
  const date = toIsoDate(value);
  if (!date) {
    throw new ToolError('invalid_request', `${fieldName} must be a real date like 2026-12-21.`);
  }
  return date;
}

// Tool: get_progress
export function getProgress(caller, args) {
  try {
    const student = requireStudentAccess(caller, args.student_id);

    const from = readDateArg(args.from, 'from');
    const to = readDateArg(args.to, 'to');
    if (from && to && from > to) {
      throw new ToolError('invalid_request', '"from" must not be after "to".');
    }

    // Dates are in YYYY-MM-DD form, so comparing them as text works.
    const entries = getDb()
      .progressLogs.filter((log) => log.student_id === student.student_id)
      .filter((log) => (from ? log.date >= from : true))
      .filter((log) => (to ? log.date <= to : true))
      .sort((a, b) => a.date.localeCompare(b.date) || a.log_id.localeCompare(b.log_id));

    // logged_by is left out on purpose
    return {
      entries: entries.map((log) => ({
        log_id: log.log_id,
        student_id: log.student_id,
        date: log.date,
        text: log.text,
      })),
    };
  } catch (error) {
    logToolError('get_progress', caller, error);
    throw error; // the error handler builds the reply
  }
}
