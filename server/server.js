import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import chatRouter from './routes/chat.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { isConfigured, getDefaultModel } from './services/groqService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim());

app.disable('x-powered-by');
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', configured: isConfigured(), defaultModel: getDefaultModel(), time: new Date().toISOString() });
});

const limiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many requests. Please slow down.', code: 'rate_limited' } },
});
app.use('/api', limiter, chatRouter);
app.use('/api', notFound);

// In production (npm run build && npm start) the backend also serves the built frontend.
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n  AURA AI server  →  http://localhost:${PORT}`);
  console.log(`  Model           →  ${getDefaultModel()}`);
  console.log(isConfigured() ? '  Groq API key    →  loaded ✓\n' : '  Groq API key    →  NOT SET. Add GROQ_API_KEY to .env and restart.\n');
});
