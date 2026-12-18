import { reset } from '../store/store.js';
import { clearActionLog } from '../store/actionLog.js';
import { ok, fail } from '../helpers/response.js';

// POST /reset: put the original data back and empty the action log.
export function resetController(req, res) {
  try {
    reset();
    clearActionLog();
    return res.status(200).json(ok({ reset: true }));
  } catch (error) {
    console.log('reset failed:', error);
    return res.status(500).json(fail('invalid_request', 'Could not reset the data.'));
  }
}
