import fs from 'node:fs';
import { ACTION_LOG_PATH } from '../config/index.js';

// Adds one successful action to actions_log.jsonl (one JSON object per line).
export function appendAction(entry) {
  fs.appendFileSync(ACTION_LOG_PATH, JSON.stringify(entry) + '\n');
}

// Every action saved so far (used for limits and duplicate checks).
export function readActions() {
  if (!fs.existsSync(ACTION_LOG_PATH)) return [];
  return fs
    .readFileSync(ACTION_LOG_PATH, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => JSON.parse(line));
}

// Empties the log (used by POST /reset).
export function clearActionLog() {
  fs.writeFileSync(ACTION_LOG_PATH, '');
}
