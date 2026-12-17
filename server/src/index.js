import app from './app.js';
import { PORT } from './config/index.js';
import { reset } from './store/store.js';
import { clearActionLog } from './store/actionLog.js';

// Start every run from the original data and an empty action log
reset();
clearActionLog();

app.listen(PORT, () => {
  console.log(`Alcovia tool service running on http://localhost:${PORT}`);
});
