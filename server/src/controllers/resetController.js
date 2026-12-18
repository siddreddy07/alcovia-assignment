import { reset } from '../store/store.js';
import { clearActionLog } from '../store/actionLog.js';

// POST /reset: put the original data back and empty the action log.
export function resetController(req, res) {
  try {
    reset();
    clearActionLog();
    return res.status(200).json({ ok: true, data: { reset: true } });
  } catch (error) {
    console.log('reset failed:', error);
    return res.status(500).json({ ok: false, error: { code: 'invalid_request', message: 'Could not reset the data.' } });
  }
}
