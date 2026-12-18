import { getDb, now } from '../store/store.js';
import { requireStudentAccess } from '../auth/access.js';
import { logToolError } from '../helpers/logger.js';

// Turns a stored session into what we are allowed to show.
// We never send internal_note or mentor_id. The family only sees summary_for_family.
export function toPublicSession(session) {
  const publicSession = {
    session_id: session.session_id,
    student_id: session.student_id,
    type: session.type,
    mentor_name: session.mentor_name,
    start: session.start,
    duration_min: session.duration_min,
    status: session.status,
    summary: session.summary_for_family,
  };

  // The date has passed but the status was never updated (for example S006).
  // We do not guess what happened. We just say so.
  if (session.status === 'scheduled' && new Date(session.start) < now()) {
    publicSession.status_note =
      'The start time has passed but the status was never updated. Ask the coach to confirm what happened.';
  }

  return publicSession;
}

// Tool: list_sessions
export function listSessions(caller, args) {
  try {
    const student = requireStudentAccess(caller, args.student_id);
    const currentTime = now();

    let sessions = getDb().sessions.filter((s) => s.student_id === student.student_id);

    if (args.status === 'upcoming') {
      // Starts in the future and has not been cancelled
      sessions = sessions.filter((s) => new Date(s.start) >= currentTime && s.status === 'scheduled');
    } else if (args.status === 'past') {
      sessions = sessions.filter((s) => new Date(s.start) < currentTime);
    }

    // Earliest first
    sessions.sort((a, b) => new Date(a.start) - new Date(b.start));

    return { sessions: sessions.map(toPublicSession) };
  } catch (error) {
    logToolError('list_sessions', caller, error);
    throw error; // the error handler builds the reply
  }
}
