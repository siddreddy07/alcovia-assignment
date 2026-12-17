import { z } from 'zod';

// The outer shape of every tool request: { caller_id, role, args }
export const envelopeSchema = z.object({
  caller_id: z.string().trim().min(1, 'caller_id is required'),
  role: z.enum(['teen', 'parent', 'coach'], { error: 'role must be teen, parent or coach' }),
  args: z.record(z.string(), z.unknown()).default({}),
});

// Turns a zod failure into one readable sentence for the model.
// Example: "student_id: Invalid input: expected string, received number"
export function describeZodError(error) {
  return error.issues
    .map((issue) => (issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message))
    .join('; ');
}
