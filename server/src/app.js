import express from 'express';
import routes from './routes/index.js';

const app = express();

app.use(express.json());

// If the body is not valid JSON, express.json() fails before any controller runs,
// so this is the only place that can answer it.
app.use((error, req, res, next) => {
  console.log('Bad request body:', error.message);
  const message = 'The request body is not valid JSON.';
  return res.status(400).json({ ok: false, error: { code: 'invalid_request', message } });
});

app.use(routes);

export default app;
