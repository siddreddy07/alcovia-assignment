import fs from 'node:fs';
import { ACTION_LOG_PATH } from '../config/index.js';

// Adds one successful action to actions_log.jsonl (one JSON object per line).
export function appendAction(entry) {
  fs.appendFileSync(ACTION_LOG_PATH, JSON.stringify(entry) + '\n');
}

// Empties the log (used by POST /reset).
export function clearActionLog() {
  fs.writeFileSync(ACTION_LOG_PATH, '');
}
