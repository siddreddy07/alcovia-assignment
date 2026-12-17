import { DATA_DIR } from '../config/index.js';
import { loadData } from './load.js';

// All data lives in memory. `db` is replaced with fresh data when reset() runs.
let db = null;

// Counters for new task / feedback ids (T-0001, FB-0001, ...)
let counters = { task: 0, feedback: 0 };

export function reset() {
  db = loadData(DATA_DIR);
  counters = { task: 0, feedback: 0 };
}

export function getDb() {
  if (!db) reset();
  return db;
}

// The ONLY place that knows the current time. It comes from meta.json, never the computer clock.
export function now() {
  return new Date(getDb().meta.now);
}

export function nextId(kind) {
  counters[kind] += 1;
  const prefix = kind === 'task' ? 'T' : 'FB';
  return `${prefix}-${String(counters[kind]).padStart(4, '0')}`;
}
