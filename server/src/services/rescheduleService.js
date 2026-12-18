import { getDb, now } from '../store/store.js';
import { appendAction, readActions } from '../store/actionLog.js';
import { requireStudentAccess } from '../auth/access.js';
import { parseDateTime, formatIst } from '../helpers/dates.js';
import { toPublicSession } from './sessionService.js';

// The program rules (newest reschedule FAQ, F017, and winter break FAQ, F016)
const NOTICE_HOURS = 12;
const MAX_RESCHEDULES_PER_MONTH = 3;
const BREAK_STARTS = '12-30'; // month-day
const BREAK_ENDS = '01-03';

const HOUR = 60 * 60 * 1000;

// Finds the session AND checks the caller may see its student.
// An unknown session ID gives the same "forbidden" as someone else's session.
function findSession(caller, sessionId) {
  const id = sessionId.toUpperCase();
  const session = getDb().sessions.find((s) => s.session_id === id);
  if (!session) {
    throw { status: 403, code: 'forbidden', message: 'You do not have access to this session.' };
  }
  const student = requireStudentAccess(caller, session.student_id);
  return { session, student };
}

function readNewTime(text) {
  const time = parseDateTime(text);
  if (time) return time;

  // A date (or time) without a timezone: we must ask, not guess
  if (/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?)?$/.test(text)) {
    throw {
      status: 422,
      code: 'needs_clarification',
      message: 'Ask the user for the exact time and send it with a timezone, like 2026-12-28T17:30:00+05:30.',
    };
  }
  throw {
    status: 400,
    code: 'invalid_request',
    message: 'new_datetime must be a real time like 2026-12-28T17:30:00+05:30.',
  };
}

function isInWinterBreak(time) {
  const monthDay = formatIst(time).slice(5, 10); // "12-31"
  return monthDay >= BREAK_STARTS || monthDay <= BREAK_ENDS;
}

// Do two sessions share any minute?
function overlaps(startA, minutesA, startB, minutesB) {
  const endA = startA.getTime() + minutesA * 60 * 1000;
  const endB = startB.getTime() + minutesB * 60 * 1000;
  return startA.getTime() < endB && startB.getTime() < endA;
}

// How many times this student's sessions were moved in the current month
function reschedulesThisMonth(studentId) {
  const month = formatIst(now()).slice(0, 7); // "2026-12"
  return readActions().filter(
    (a) => a.tool === 'reschedule_session' && a.student_id === studentId && a.at.startsWith(month)
  ).length;
}

// Tool: reschedule_session
// Every check happens BEFORE anything is changed, so a refused request changes nothing.
export function rescheduleSession(caller, args) {
  try {
    const { session, student } = findSession(caller, args.session_id);
    const currentTime = now();
    const oldStart = new Date(session.start);

    // 1. Can this session be moved at all?
    if (student.status === 'paused') {
      throw {
        status: 403,
        code: 'forbidden',
        message: "This student's program is paused. Sessions cannot be rescheduled.",
      };
    }
    if (session.status !== 'scheduled') {
      throw {
        status: 400,
        code: 'invalid_request',
        message: `This session is ${session.status}, so it cannot be moved.`,
      };
    }
    if (oldStart <= currentTime) {
      throw { status: 400, code: 'invalid_request', message: 'This session has already started or passed.' };
    }
    if (oldStart - currentTime < NOTICE_HOURS * HOUR) {
      throw {
        status: 400,
        code: 'invalid_request',
        message: `Sessions need at least ${NOTICE_HOURS} hours' notice to be moved.`,
      };
    }

    // 2. Is the new time acceptable?
    const newStart = readNewTime(args.new_datetime);
    if (newStart - currentTime < NOTICE_HOURS * HOUR) {
      throw {
        status: 400,
        code: 'invalid_request',
        message: `The new time must be at least ${NOTICE_HOURS} hours from now.`,
      };
    }
    if (newStart.getTime() === oldStart.getTime()) {
      throw { status: 400, code: 'invalid_request', message: 'The session is already at that time.' };
    }
    if (isInWinterBreak(newStart)) {
      throw {
        status: 400,
        code: 'invalid_request',
        message: 'There are no sessions from 30 December to 3 January (winter break).',
      };
    }

    // 3. Monthly limit
    if (reschedulesThisMonth(student.student_id) >= MAX_RESCHEDULES_PER_MONTH) {
      throw {
        status: 400,
        code: 'invalid_request',
        message: `The limit of ${MAX_RESCHEDULES_PER_MONTH} reschedules this month is used up. Escalate to the coach instead.`,
      };
    }

    // 4. No double booking, for the student or for the mentor
    const clash = getDb().sessions.some(
      (other) =>
        other.session_id !== session.session_id &&
        other.status === 'scheduled' &&
        (other.student_id === session.student_id || other.mentor_id === session.mentor_id) &&
        overlaps(newStart, session.duration_min, new Date(other.start), other.duration_min)
    );
    if (clash) {
      throw {
        status: 400,
        code: 'invalid_request',
        message: 'The student or the mentor already has a session at that time.',
      };
    }

    // All checks passed: write the log first, then change the data
    const newStartText = formatIst(newStart);
    appendAction({
      at: formatIst(currentTime),
      tool: 'reschedule_session',
      caller_id: caller.id,
      role: caller.role,
      student_id: student.student_id,
      session_id: session.session_id,
      old_start: session.start,
      new_start: newStartText,
    });
    session.start = newStartText;

    return { session: toPublicSession(session) };
  } catch (error) {
    throw error; // the controller catches it
  }
}
