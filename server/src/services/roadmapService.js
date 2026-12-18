import { getDb } from '../store/store.js';
import { requireStudentAccess } from '../auth/access.js';
import { ToolError } from '../helpers/response.js';
import { logToolError } from '../helpers/logger.js';

// Tool: get_roadmap
export function getRoadmap(caller, args) {
  try {
    const student = requireStudentAccess(caller, args.student_id);

    const roadmap = getDb().roadmaps.find((r) => r.student_id === student.student_id);
    if (!roadmap) {
      // Do not invent an empty roadmap. Say clearly that there is none.
      throw new ToolError('not_found', `${student.student_id} does not have a roadmap yet.`);
    }

    return {
      student_id: roadmap.student_id,
      updated_at: roadmap.updated_at,
      goals: roadmap.goals.map((goal) => ({
        goal_id: goal.goal_id,
        title: goal.title,
        milestones: goal.milestones.map((milestone) => ({
          milestone_id: milestone.milestone_id,
          title: milestone.title,
          status: milestone.status,
          due_date: milestone.due_date,
        })),
      })),
    };
  } catch (error) {
    logToolError('get_roadmap', caller, error);
    throw error; // the error handler builds the reply
  }
}
