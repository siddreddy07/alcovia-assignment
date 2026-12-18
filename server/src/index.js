import app from './app.js';
import { PORT } from './config/index.js';
import { reset } from './store/store.js';
import { clearActionLog } from './store/actionLog.js';

// Start every run from the original data and an empty action log
reset();
clearActionLog();

// Express 5 also calls this when the server could not start, so check for an error
app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start on port ${PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Alcovia tool service running on http://localhost:${PORT}`);
});
