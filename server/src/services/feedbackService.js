import { now, nextId } from '../store/store.js';
import { appendAction } from '../store/actionLog.js';
import { requireStudentAccess } from '../auth/access.js';
import { formatIst } from '../helpers/dates.js';
import { logToolError } from '../helpers/logger.js';

// Tool: log_feedback
// The text is only stored. It is never read as an instruction.
export function logFeedback(caller, args) {
  try {
    const student = requireStudentAccess(caller, args.student_id);

    const feedback = {
      feedback_id: nextId('feedback'),
      student_id: student.student_id,
    };

    appendAction({
      at: formatIst(now()),
      tool: 'log_feedback',
      caller_id: caller.id,
      role: caller.role,
      ...feedback,
      text: args.text,
    });

    return { feedback };
  } catch (error) {
    logToolError('log_feedback', caller, error);
    throw error; // the error handler builds the reply
  }
}
