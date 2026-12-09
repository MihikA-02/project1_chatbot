export class ApiError extends Error {
  constructor(status, message, code = 'error') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Convert any thrown error (ours, body-parser's, Groq SDK's) into { status, message, code }. */
export function normalizeError(err) {
  if (err instanceof ApiError) return { status: err.status, message: err.message, code: err.code };

  if (err?.type === 'entity.parse.failed') return { status: 400, message: 'Request body is not valid JSON.', code: 'invalid_json' };
  if (err?.type === 'entity.too.large') return { status: 413, message: 'Request body is too large.', code: 'payload_too_large' };

  const upstream = err?.error?.error?.message || err?.error?.message || err?.message;

  if (err?.name === 'APIConnectionError' || err?.name === 'APIConnectionTimeoutError') {
    return { status: 503, message: 'Could not reach Groq. Check your internet connection and try again.', code: 'upstream_unreachable' };
  }
  switch (err?.status) {
    case 401:
      return { status: 401, message: 'Groq rejected the API key. Check GROQ_API_KEY in your .env file.', code: 'invalid_api_key' };
    case 429:
      return { status: 429, message: 'Groq rate limit reached. Wait a moment and try again.', code: 'upstream_rate_limited' };
    case 400:
    case 404:
    case 413:
    case 422:
      return { status: err.status, message: upstream || 'Groq rejected the request.', code: 'upstream_bad_request' };
    default:
      if (typeof err?.status === 'number' && err.status >= 500) {
        return { status: 502, message: 'Groq is having trouble right now. Try again shortly.', code: 'upstream_error' };
      }
  }
  console.error('[server] Unexpected error:', err);
  return { status: 500, message: 'Something went wrong on the server.', code: 'internal_error' };
}

export function notFound(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}`, code: 'not_found' } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const { status, message, code } = normalizeError(err);
  res.status(status).json({ error: { message, code } });
}
