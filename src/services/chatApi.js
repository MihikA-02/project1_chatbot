const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function readError(res) {
  try {
    const data = await res.json();
    return data?.error?.message || `Request failed (${res.status}).`;
  } catch {
    return `Request failed (${res.status}).`;
  }
}

const NETWORK_MSG = "Can't reach the AURA server. Make sure the backend is running (npm run dev).";

/**
 * POST /api/chat/stream and read the Server-Sent Events as they arrive.
 * Calls onToken(text) for every token. Rejects with AbortError if cancelled.
 */
export async function streamChat({ messages, model, temperature, maxTokens, signal, onToken }) {
  let res;
  try {
    res = await fetch(`${API}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, model: model || undefined, temperature, maxTokens }),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error(NETWORK_MSG);
  }
  if (!res.ok) throw new Error(await readError(res));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finished = false;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let end;
      while ((end = buffer.indexOf('\n\n')) !== -1) {
        const raw = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        const line = raw.split('\n').find((l) => l.startsWith('data:'));
        if (!line) continue;
        const evt = JSON.parse(line.slice(5).trim());
        if (evt.token) onToken(evt.token);
        else if (evt.error) throw new Error(evt.error.message || 'The response failed.');
        else if (evt.done) finished = true;
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    if (err instanceof TypeError) throw new Error('Connection lost while the response was streaming.');
    throw err;
  }
  if (!finished) throw new Error('The response was interrupted before it finished.');
}

export async function fetchModels() {
  const res = await fetch(`${API}/api/models`);
  if (!res.ok) throw new Error(await readError(res));
  return res.json(); // { models, defaultModel, configured }
}

export async function fetchHealth() {
  try {
    const res = await fetch(`${API}/api/health`);
    if (!res.ok) return { reachable: false, configured: false };
    return { reachable: true, ...(await res.json()) };
  } catch {
    return { reachable: false, configured: false };
  }
}
