import express from 'express';
import routes from './routes/index.js';
import { fail } from './helpers/response.js';

const app = express();

app.use(express.json());

// If the body is not valid JSON, express.json() fails before any controller runs,
// so this is the only place that can answer it.
app.use((error, req, res, next) => {
  console.log('Bad request body:', error.message);
  return res.status(400).json(fail('invalid_request', 'The request body is not valid JSON.'));
});

app.use(routes);

export default app;
