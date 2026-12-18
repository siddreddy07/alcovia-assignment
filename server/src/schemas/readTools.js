import { z } from 'zod';

// Input checks for the read tools. ".strict()" means extra, unknown arguments are rejected.

const studentId = z.string().trim().min(1).describe('The student ID, for example "ST012".');

export const listStudentsSchema = z
  .object({
    name: z.string().optional().describe('Optional. Part of a student name to search for.'),
  })
  .strict();

export const getRoadmapSchema = z.object({ student_id: studentId }).strict();

export const listSessionsSchema = z
  .object({
    student_id: studentId,
    status: z
      .enum(['upcoming', 'past'])
      .optional()
      .describe('Optional. "upcoming" or "past". Leave out to get every session.'),
  })
  .strict();

export const getProgressSchema = z
  .object({
    student_id: studentId,
    from: z.string().optional().describe('Optional. Start date, YYYY-MM-DD (included), for example "2026-11-01".'),
    to: z.string().optional().describe('Optional. End date, YYYY-MM-DD (included).'),
  })
  .strict();

export const searchFaqsSchema = z
  .object({
    query: z.string().trim().min(1, 'query must not be empty').describe('The question, in plain words.'),
  })
  .strict();
