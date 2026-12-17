import { getDb } from '../store/store.js';
import { ToolError } from '../helpers/response.js';

// Checks that the caller is a real person and that their role matches their ID.
// Example: role "teen" must use a student ID, "parent" a parent ID, "coach" a coach ID.
// Returns a small caller object like { id: "P007", role: "parent" }.
export function authenticate(callerId, role) {
  const db = getDb();
  const id = callerId.trim().toUpperCase();

  let person = null;
  if (role === 'teen') {
    person = db.students.find((student) => student.student_id === id);
  } else if (role === 'parent') {
    person = db.parents.find((parent) => parent.parent_id === id);
  } else if (role === 'coach') {
    person = db.coaches.find((coach) => coach.coach_id === id);
  }

  if (!person) {
    throw new ToolError('forbidden', 'The caller_id does not match a known user with this role.');
  }

  return { id, role };
}
