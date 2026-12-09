import Groq from 'groq-sdk';
import { ApiError } from '../middleware/errorHandler.js';

const FALLBACK_MODEL = 'llama-3.3-70b-versatile';
const SYSTEM_PROMPT =
  'You are AURA, a thoughtful, friendly and highly capable AI assistant. ' +
  'Give clear, accurate answers. Format responses with Markdown (headings, lists, tables, and fenced code blocks ' +
  'with a language tag) when it improves readability. Be concise unless the user asks for depth.';

const isPlaceholder = (v) => !v || /^your_/i.test(v.trim());

export const isConfigured = () => !isPlaceholder(process.env.GROQ_API_KEY);
export const getDefaultModel = () => (isPlaceholder(process.env.GROQ_MODEL) ? FALLBACK_MODEL : process.env.GROQ_MODEL.trim());

let client = null;
function getClient() {
  if (!isConfigured()) {
    throw new ApiError(503, 'GROQ_API_KEY is not configured. Add your key to the .env file and restart the server.', 'not_configured');
  }
  // The key is read server-side only and never sent to the browser.
  if (!client) client = new Groq({ apiKey: process.env.GROQ_API_KEY.trim() });
  return client;
}

function buildParams({ messages, model, temperature, maxTokens }, stream) {
  return {
    model: model || getDefaultModel(),
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    temperature,
    max_completion_tokens: maxTokens,
    stream,
  };
}

/** Non-streaming completion. */
export async function createCompletion(opts, signal) {
  const res = await getClient().chat.completions.create(buildParams(opts, false), { signal });
  return {
    content: res.choices?.[0]?.message?.content ?? '',
    model: res.model,
    usage: res.usage ?? null,
  };
}

/** Streaming completion: yields text tokens as Groq produces them. */
export async function* streamCompletion(opts, signal) {
  const stream = await getClient().chat.completions.create(buildParams(opts, true), { signal });
  for await (const chunk of stream) {
    const token = chunk.choices?.[0]?.delta?.content;
    if (token) yield token;
  }
}

// Model list is cached briefly so the settings dropdown is cheap to open.
const MODEL_CACHE_MS = 10 * 60 * 1000;
let modelCache = { at: 0, models: null };
const NON_CHAT = /whisper|tts|guard|orpheus|playai|embed|distil-whisper/i;

export async function listModels() {
  if (modelCache.models && Date.now() - modelCache.at < MODEL_CACHE_MS) return modelCache.models;
  const res = await getClient().models.list();
  const models = (res.data ?? []).map((m) => m.id).filter((id) => !NON_CHAT.test(id)).sort();
  modelCache = { at: Date.now(), models };
  return models;
}
