import { getDb } from '../store/store.js';
import { ToolError } from '../helpers/response.js';

// THE place where "who may see which student" is decided. Every tool uses these two functions.
// students.json is the source of truth (parents.json and coaches.json agree with it).

// Can this caller see this one student record?
function canSee(caller, student) {
  if (caller.role === 'teen') return student.student_id === caller.id;
  if (caller.role === 'parent') return student.parent_ids.includes(caller.id);
  if (caller.role === 'coach') return student.coach_id === caller.id;
  return false;
}

// All students this caller may see.
export function getVisibleStudents(caller) {
  return getDb().students.filter((student) => canSee(caller, student));
}

// Returns the student if the caller may see them. Otherwise throws "forbidden".
// A student ID that does not exist gives the SAME answer, so nobody can find out which IDs exist.
export function requireStudentAccess(caller, studentId) {
  const id = studentId.trim().toUpperCase();
  const student = getDb().students.find((s) => s.student_id === id);

  if (!student || !canSee(caller, student)) {
    throw new ToolError('forbidden', 'You do not have access to this student.');
  }
  return student;
}
