import express from 'express';
import mongoose from 'mongoose';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { api, seed } from './routes.js';

if (!process.env.MONGODB_URI)
  throw new Error(
    'MONGODB_URI missing. Copy .env.example to .env and configure MongoDB.',
  );
await mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 8000,
});
await seed();

const app = express();
app.disable('x-powered-by');
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use('/api', express.json({ limit: '16kb' }), api);
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'Unknown endpoint.' }),
);
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
app.use(express.static(dist));
app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: dist }));
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err.name);
  res
    .status(status)
    .json({
      error:
        status === 500 ? 'Service unavailable. Try again.' : 'Invalid request.',
    });
});
const server = app.listen(Number(process.env.PORT || 3001), '127.0.0.1');
async function stop() {
  server.closeAllConnections();
  server.close();
  await mongoose.disconnect();
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
