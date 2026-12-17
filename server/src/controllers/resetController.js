import { reset } from '../store/store.js';
import { clearActionLog } from '../store/actionLog.js';
import { ok } from '../helpers/response.js';

// POST /reset: put the original data back and empty the action log.
export function resetController(req, res) {
  reset();
  clearActionLog();
  res.json(ok({ reset: true }));
}
