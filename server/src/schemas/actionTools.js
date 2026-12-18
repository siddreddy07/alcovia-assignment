import { z } from 'zod';

// Input checks for the three action tools.

const studentId = z.string().trim().min(1).describe('The student ID, for example "ST012".');

export const rescheduleSessionSchema = z
  .object({
    session_id: z.string().trim().min(1).describe('The session to move, for example "S005". Get it from list_sessions.'),
    new_datetime: z
      .string()
      .trim()
      .min(1)
      .describe('New start time with timezone, for example "2026-12-28T17:30:00+05:30".'),
  })
  .strict();

export const ESCALATION_REASONS = [
  'mentor_change',
  'schedule_conflict',
  'progress_concern',
  'wellbeing',
  'payment',
  'complaint',
  'technical_issue',
  'other',
];

export const escalateToCoachSchema = z
  .object({
    student_id: studentId,
    reason: z.enum(ESCALATION_REASONS).describe('Why the coach is needed. Use "other" if nothing else fits.'),
    summary: z
      .string()
      .trim()
      .min(1, 'summary must not be empty')
      .max(2000, 'summary is too long (2000 characters at most)')
      .describe('What the coach needs to know, in one to three sentences, including what the user wants.'),
  })
  .strict();

export const logFeedbackSchema = z
  .object({
    student_id: studentId,
    text: z
      .string()
      .trim()
      .min(1, 'text must not be empty')
      .max(2000, 'text is too long (2000 characters at most)')
      .describe("The feedback or complaint, in the user's own words."),
  })
  .strict();
