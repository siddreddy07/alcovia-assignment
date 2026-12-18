import {
  listStudentsSchema,
  getRoadmapSchema,
  listSessionsSchema,
  getProgressSchema,
  searchFaqsSchema,
} from '../schemas/readTools.js';
import { listStudents } from '../services/studentService.js';
import { getRoadmap } from '../services/roadmapService.js';
import { listSessions } from '../services/sessionService.js';
import { getProgress } from '../services/progressService.js';
import { searchFaqs } from '../services/faqService.js';
import {
  rescheduleSessionSchema,
  escalateToCoachSchema,
  logFeedbackSchema,
} from '../schemas/actionTools.js';
import { rescheduleSession } from '../services/rescheduleService.js';
import { escalateToCoach } from '../services/escalationService.js';
import { logFeedback } from '../services/feedbackService.js';

// The list of tools. Each tool has:
//   description: what a model reads to decide when to use it
//   schema:      the zod check for its arguments
//   handler:     the function that does the work: (caller, args) => data
export const tools = {
  list_students: {
    description:
      'List the students the current user can act for. Use it first when you do not know a student_id. Optionally filter by name.',
    schema: listStudentsSchema,
    handler: listStudents,
  },
  get_roadmap: {
    description: "Get a student's goals and milestones (with status and due dates).",
    schema: getRoadmapSchema,
    handler: getRoadmap,
  },
  list_sessions: {
    description: "List a student's mentor sessions, earliest first. Use status upcoming or past, or leave it out for all.",
    schema: listSessionsSchema,
    handler: listSessions,
  },
  get_progress: {
    description: "Get a student's dated progress entries, optionally between two dates (both included).",
    schema: getProgressSchema,
    handler: getProgress,
  },
  search_faqs: {
    description: 'Search the program FAQs (rules, policies, timings). Pass the question in plain words.',
    schema: searchFaqsSchema,
    handler: searchFaqs,
  },
  reschedule_session: {
    description:
      'Move an upcoming session to a new time. This changes the real schedule, so confirm the exact time with the user first.',
    schema: rescheduleSessionSchema,
    handler: rescheduleSession,
  },
  escalate_to_coach: {
    description:
      "Create a task for the student's coach when the user needs a person: a mentor change, a concern, a complaint that needs action.",
    schema: escalateToCoachSchema,
    handler: escalateToCoach,
  },
  log_feedback: {
    description: 'Record feedback or a complaint about the program. Use escalate_to_coach instead if someone must act on it.',
    schema: logFeedbackSchema,
    handler: logFeedback,
  },
};
