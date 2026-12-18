import { getVisibleStudents } from '../auth/access.js';
import { logToolError } from '../helpers/logger.js';

// Tool: list_students
// Returns only the students this caller is allowed to see, optionally filtered by name.
export function listStudents(caller, args) {
  try {
    let students = getVisibleStudents(caller);

    const search = (args.name ?? '').trim().toLowerCase();
    if (search !== '') {
      students = students.filter((student) => student.name.toLowerCase().includes(search));
    }

    // Only these fields are sent back. No phone numbers, no parent IDs.
    return {
      students: students.map((student) => ({
        student_id: student.student_id,
        name: student.name,
        grade: student.grade,
        coach_id: student.coach_id,
        status: student.status,
      })),
    };
  } catch (error) {
    logToolError('list_students', caller, error);
    throw error; // the error handler builds the reply
  }
}
