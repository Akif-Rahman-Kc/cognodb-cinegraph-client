/**
 * CineGraph API service layer.
 * All HTTP calls go through here — components should not fetch directly.
 *
 * Failure handling:
 * - Network / DNS / offline → NETWORK_ERROR
 * - Timeout → TIMEOUT
 * - Non-JSON or malformed success body → INVALID_RESPONSE
 * - API error envelope → ApiError with server code/message (already sanitized)
 */

import { sanitizeClientMessage } from '../utils/userFacingError.js';

/**
 * Public API origin for production (set at build time on Vercel).
 * Example: https://cinegraph-api.onrender.com
 * Leave empty in local dev so Vite proxies /api → localhost:5000.
 * Never put CognoDB secrets in VITE_* variables.
 */
const API_BASE = String(import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
/** Default request timeout (ms) */
const DEFAULT_TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   * @param {string} [code]
   * @param {Record<string, string>} [fields]
   */
  constructor(message, status, code, fields) {
    super(sanitizeClientMessage(message));
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/**
 * @param {string} path
 * @param {RequestInit & { timeoutMs?: number, acceptDegraded?: boolean }} [options]
 */
async function request(path, options = {}) {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    acceptDegraded = false,
    ...fetchOptions
  } = options;
  const url = `${API_BASE}${path}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        ...(fetchOptions.headers || {}),
      },
      ...fetchOptions,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'The request timed out. Please try again.',
        0,
        'TIMEOUT',
      );
    }
    throw new ApiError(
      'Cannot reach the CineGraph API. Is the server running?',
      0,
      'NETWORK_ERROR',
    );
  } finally {
    clearTimeout(timer);
  }

  let body = null;
  let rawText = '';
  try {
    rawText = await response.text();
  } catch {
    throw new ApiError(
      'Failed to read the API response.',
      response.status,
      'INVALID_RESPONSE',
    );
  }

  if (rawText) {
    try {
      body = JSON.parse(rawText);
    } catch {
      // Non-JSON body
      if (!response.ok) {
        throw new ApiError(
          `Request failed (${response.status})`,
          response.status,
          'REQUEST_FAILED',
        );
      }
      throw new ApiError(
        'The API returned a non-JSON response.',
        response.status,
        'INVALID_RESPONSE',
      );
    }
  }

  // Health (and similar): 503 with { data } is intentional degraded status
  if (
    !response.ok &&
    acceptDegraded &&
    body &&
    typeof body === 'object' &&
    body.data
  ) {
    return body.data;
  }

  if (!response.ok) {
    const message =
      body?.error?.message ||
      body?.message ||
      `Request failed (${response.status})`;
    const code = body?.error?.code || mapStatusToCode(response.status);
    const fields = body?.error?.fields;
    throw new ApiError(message, response.status, code, fields);
  }

  // Health may return 503 with success:false — handled above via !ok
  // Success path: require a usable payload
  if (body && typeof body === 'object' && 'success' in body && body.success === false) {
    throw new ApiError(
      body?.error?.message || 'Request failed',
      response.status || 500,
      body?.error?.code || 'REQUEST_FAILED',
      body?.error?.fields,
    );
  }

  if (body && typeof body === 'object' && 'data' in body) {
    return body.data;
  }

  // Empty 200 body is unexpected for our API
  if (body === null) {
    throw new ApiError(
      'The API returned an empty response.',
      response.status,
      'INVALID_RESPONSE',
    );
  }

  return body;
}

function mapStatusToCode(status) {
  if (status === 400) return 'VALIDATION_ERROR';
  if (status === 404) return 'NOT_FOUND';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 503) return 'DATABASE_UNAVAILABLE';
  if (status >= 500) return 'INTERNAL_ERROR';
  return 'REQUEST_FAILED';
}

function withQuery(path, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });
  const q = qs.toString();
  return q ? `${path}?${q}` : path;
}

// ---------------------------------------------------------------------------
// Public API methods
// ---------------------------------------------------------------------------

export function getHealth() {
  // 503 still returns a structured health payload (database.ok: false)
  return request('/api/health', { acceptDegraded: true });
}

export function getMovies({ limit = 20 } = {}) {
  return request(withQuery('/api/movies', { limit }));
}

export function getMoviesByGenre(genreId, { limit = 40 } = {}) {
  return request(
    withQuery(`/api/genres/${encodeURIComponent(genreId)}/movies`, {
      limit,
    }),
  );
}

export function getMovie(id) {
  return request(`/api/movies/${encodeURIComponent(id)}`);
}

export function getMovieRecommendations(id, { limit = 10 } = {}) {
  return request(
    withQuery(`/api/movies/${encodeURIComponent(id)}/recommendations`, {
      limit,
    }),
  );
}

export function getMovieGraph(id, { limit = 12 } = {}) {
  return request(
    withQuery(`/api/movies/${encodeURIComponent(id)}/graph`, { limit }),
  );
}

export function getActor(id, { limit = 12 } = {}) {
  return request(
    withQuery(`/api/actors/${encodeURIComponent(id)}`, { limit }),
  );
}

export function getActorMovies(id) {
  return request(`/api/actors/${encodeURIComponent(id)}/movies`);
}

export function getDirector(id, { limit = 12 } = {}) {
  return request(
    withQuery(`/api/directors/${encodeURIComponent(id)}`, { limit }),
  );
}

export function search(q, { limit = 24 } = {}) {
  return request(withQuery('/api/search', { q, limit }));
}
