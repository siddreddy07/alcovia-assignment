import { now, nextId } from '../store/store.js';
import { appendAction, readActions } from '../store/actionLog.js';
import { requireStudentAccess } from '../auth/access.js';
import { formatIst } from '../helpers/dates.js';
import { ToolError } from '../helpers/response.js';
import { logToolError } from '../helpers/logger.js';

// A summary shorter than this ("help") does not tell the coach anything
const MIN_SUMMARY_LENGTH = 10;

// Tool: escalate_to_coach
// Nothing is sent to anyone. The task is only written to the action log.
export function escalateToCoach(caller, args) {
  try {
    const student = requireStudentAccess(caller, args.student_id);

    if (args.summary.length < MIN_SUMMARY_LENGTH) {
      throw new ToolError('needs_clarification', 'Ask the user what the coach should help with, then send a fuller summary.');
    }

    // Do not give the coach the same task twice
    const duplicate = readActions().find(
      (a) =>
        a.tool === 'escalate_to_coach' &&
        a.student_id === student.student_id &&
        a.reason === args.reason &&
        a.summary.toLowerCase() === args.summary.toLowerCase()
    );
    if (duplicate) {
      throw new ToolError('invalid_request', `This was already sent to the coach as task ${duplicate.task_id}.`);
    }

    const task = {
      task_id: nextId('task'),
      student_id: student.student_id,
      // Always taken from the student record, never from the request
      coach_id: student.coach_id,
      reason: args.reason,
    };

    appendAction({
      at: formatIst(now()),
      tool: 'escalate_to_coach',
      caller_id: caller.id,
      role: caller.role,
      ...task,
      summary: args.summary,
    });

    return { task };
  } catch (error) {
    logToolError('escalate_to_coach', caller, error);
    throw error; // the error handler builds the reply
  }
}
