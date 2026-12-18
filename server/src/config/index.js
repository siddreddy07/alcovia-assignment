import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const PORT = Number(process.env.PORT) || 3000;

// The original JSON files live in the repo-level data/ folder
export const DATA_DIR = path.resolve(here, '../../../data');

// Every successful action is appended here (one JSON object per line)
// (the tests point this somewhere else, so they never clear the real log)
export const ACTION_LOG_PATH = process.env.ACTION_LOG_PATH || path.resolve(here, '../../actions_log.jsonl');
