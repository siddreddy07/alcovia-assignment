import {
  listStudentsSchema,
  getRoadmapSchema,
  listSessionsSchema,
  getProgressSchema,
  searchFaqsSchema,
} from '../schemas/readTools.js';
import {
  rescheduleSessionSchema,
  escalateToCoachSchema,
  logFeedbackSchema,
} from '../schemas/actionTools.js';
import { listStudents } from '../services/studentService.js';
import { getRoadmap } from '../services/roadmapService.js';
import { listSessions } from '../services/sessionService.js';
import { getProgress } from '../services/progressService.js';
import { searchFaqs } from '../services/faqService.js';
import { rescheduleSession } from '../services/rescheduleService.js';
import { escalateToCoach } from '../services/escalationService.js';
import { logFeedback } from '../services/feedbackService.js';

// The list of tools. Each tool has:
//   description: what a model reads to decide when to use it (also shown by GET /tools)
//   schema:      the zod check for its arguments
//   handler:     the function that does the work: (caller, args) => data
export const tools = {
  list_students: {
    description: `List the students the current user can act for (a teen: themselves, a parent: their children, a coach: their assigned students).
Use it first whenever you do not know the student_id, or the user names a child or student ("Aarav").
If more than one student matches and the user did not say which, ask them. Never pick one yourself.
An empty list means no student of THIS user matches.`,
    schema: listStudentsSchema,
    handler: listStudents,
  },

  get_roadmap: {
    description: `Get one student's goals and milestones, with status (done, in_progress, not_started) and due dates.
Use it for "what is left on the roadmap?" or "what are the goals?". Not for sessions or weekly updates.
updated_at says when the roadmap was last edited; newer progress entries may disagree with it.
not_found: this student has no roadmap yet. Say so, do not describe one.
forbidden: this user may not see this student. Do not try other IDs.`,
    schema: getRoadmapSchema,
    handler: getRoadmap,
  },

  list_sessions: {
    description: `List one student's mentor sessions, earliest first, with mentor name, start time (India time), status and summary.
Use status "upcoming" for "when is my next session?" (the first result is the next one), "past" for earlier sessions, or leave it out for all.
Also use it to find the session_id before reschedule_session.
A status_note on a session means its outcome was never recorded: do not say it happened or did not happen.
forbidden: this user may not see this student.`,
    schema: listSessionsSchema,
    handler: listSessions,
  },

  get_progress: {
    description: `Get one student's dated progress entries, earliest first. Optional from and to dates (YYYY-MM-DD) are both included.
Use it for "how is my child doing?" or "what happened last month?". Not for planned goals (use get_roadmap).
An empty list means nothing was logged in that range.
invalid_request: a date is wrong or from is after to. forbidden: this user may not see this student.`,
    schema: getProgressSchema,
    handler: getProgress,
  },

  search_faqs: {
    description: `Search the program's FAQs: rules, policies, timings, fees, refunds, breaks, app and support.
Use it for general questions that are not about one student's own records. Pass the question in plain words.
Results are best match first; answer only from an entry that really answers the question.
An empty list means the FAQs do not cover it: say you do not know and suggest asking the coach.`,
    schema: searchFaqsSchema,
    handler: searchFaqs,
  },

  reschedule_session: {
    description: `Move one upcoming session to a new time. This changes a family's real schedule.
Call it only after the user has asked for the move and confirmed the exact date and time. Get session_id from list_sessions.
Rules: at least 12 hours' notice, at most 3 moves per student per month, no sessions from 30 December to 3 January, no double booking.
needs_clarification: the time or timezone is missing, ask the user.
invalid_request: a rule forbids the move, tell the user the reason from the message. Do not retry with a time the user did not choose.
forbidden: not this user's session, or the program is paused.`,
    schema: rescheduleSessionSchema,
    handler: rescheduleSession,
  },

  escalate_to_coach: {
    description: `Create a task for the student's coach when a person has to act: a mentor change, a clash with timings, a worry about progress or wellbeing, a payment or refund question, or anything you cannot do with the other tools.
The coach is chosen automatically from the student record.
For a comment that needs no action, use log_feedback instead.
needs_clarification: the summary is too vague, ask the user for details. invalid_request: the same task was already created.
Success means a task was recorded, not that the coach has replied or agreed.`,
    schema: escalateToCoachSchema,
    handler: escalateToCoach,
  },

  log_feedback: {
    description: `Record feedback or a complaint about the program, a session or a workshop, about one student.
Use it when the user wants something noted. If someone must act or reply, use escalate_to_coach instead.
Pass the user's own words. Success means it was recorded, nothing more.`,
    schema: logFeedbackSchema,
    handler: logFeedback,
  },
};
