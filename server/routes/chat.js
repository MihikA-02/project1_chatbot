import { Router } from 'express';
import { ApiError, normalizeError } from '../middleware/errorHandler.js';
import { createCompletion, streamCompletion, listModels, getDefaultModel, isConfigured } from '../services/groqService.js';

const router = Router();

const MAX_MESSAGES = 30; // context window guard: only the most recent turns are forwarded
const MAX_CHARS = 12000; // per message
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function parseBody(body) {
  const { messages, model, temperature, maxTokens } = body ?? {};
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ApiError(400, '`messages` must be a non-empty array.', 'invalid_request');
  }
  const clean = messages
    .slice(-MAX_MESSAGES)
    .map((m) => {
      if (!m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string') {
        throw new ApiError(400, 'Each message needs a role ("user" or "assistant") and string content.', 'invalid_request');
      }
      return { role: m.role, content: m.content.slice(0, MAX_CHARS) };
    })
    .filter((m) => m.content.trim().length > 0);
  if (clean.length === 0) throw new ApiError(400, 'No message content to send.', 'invalid_request');

  if (model !== undefined && model !== '' && (typeof model !== 'string' || !/^[\w.\-/:]{1,100}$/.test(model))) {
    throw new ApiError(400, 'Invalid model name.', 'invalid_request');
  }
  return {
    messages: clean,
    model: model || undefined,
    temperature: typeof temperature === 'number' ? clamp(temperature, 0, 2) : undefined,
    maxTokens: Number.isFinite(maxTokens) ? clamp(Math.round(maxTokens), 1, 8192) : undefined,
  };
}

// POST /api/chat — single JSON response
router.post('/chat', async (req, res, next) => {
  try {
    const params = parseBody(req.body);
    const controller = new AbortController();
    res.on('close', () => !res.writableEnded && controller.abort());
    res.json(await createCompletion(params, controller.signal));
  } catch (err) {
    next(err);
  }
});

// POST /api/chat/stream — Server-Sent Events: {token} … {done} | {error}
router.post('/chat/stream', async (req, res, next) => {
  let params;
  try {
    params = parseBody(req.body);
  } catch (err) {
    return next(err);
  }

  const controller = new AbortController();
  // Client pressed "Stop" or closed the tab → cancel the upstream Groq request too.
  res.on('close', () => !res.writableEnded && controller.abort());
  const send = (payload) => res.write(`data: ${JSON.stringify(payload)}\n\n`);

  try {
    const tokens = streamCompletion(params, controller.signal);
    // Wait for the first token before committing to a 200 so auth/model errors return proper HTTP statuses.
    let step = await tokens.next();
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    while (!step.done) {
      send({ token: step.value });
      step = await tokens.next();
    }
    send({ done: true });
    res.end();
  } catch (err) {
    if (controller.signal.aborted) return res.writableEnded ? undefined : res.end();
    if (!res.headersSent) return next(err);
    const { message, code } = normalizeError(err);
    send({ error: { message, code } });
    res.end();
  }
});

// GET /api/models — chat models available to the configured key
router.get('/models', async (req, res, next) => {
  const defaultModel = getDefaultModel();
  if (!isConfigured()) return res.json({ models: [defaultModel], defaultModel, configured: false });
  try {
    const models = await listModels();
    res.json({ models: models.includes(defaultModel) ? models : [defaultModel, ...models], defaultModel, configured: true });
  } catch (err) {
    next(err);
  }
});

export default router;
