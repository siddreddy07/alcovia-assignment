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
