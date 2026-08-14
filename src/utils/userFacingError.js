/**
 * Map API / network failures to safe, user-facing copy.
 * Never surfaces stack traces or credential material.
 */

/**
 * @param {unknown} err
 * @returns {{ title: string, message: string, code: string, status: number|null, canRetry: boolean }}
 */
export function getUserFacingError(err) {
  const status = err?.status ?? null;
  const code = err?.code || 'UNKNOWN';
  let message = sanitizeClientMessage(err?.message || 'Please try again.');

  // Prefer structured API codes
  switch (code) {
    case 'NETWORK_ERROR':
      return {
        title: 'API unavailable',
        message:
          'Cannot reach the CineGraph API. Check your connection or confirm the server is running.',
        code,
        status,
        canRetry: true,
      };
    case 'TIMEOUT':
      return {
        title: 'Request timed out',
        message:
          'The server took too long to respond. Check your network and try again.',
        code,
        status,
        canRetry: true,
      };
    case 'INVALID_RESPONSE':
      return {
        title: 'Unexpected response',
        message:
          'The API returned data in an unexpected format. Please try again or restart the server.',
        code,
        status,
        canRetry: true,
      };
    case 'DATABASE_UNAVAILABLE':
    case 'DATABASE_ERROR':
    case 'DATABASE_AUTH_ERROR':
    case 'CONFIG_MISSING':
      return {
        title: 'Database unavailable',
        message,
        code,
        status: status || 503,
        canRetry: true,
      };
    case 'NOT_FOUND':
      return {
        title: 'Not found',
        message,
        code,
        status: status || 404,
        canRetry: false,
      };
    case 'VALIDATION_ERROR':
      return {
        title: 'Invalid request',
        message,
        code,
        status: status || 400,
        canRetry: false,
      };
    case 'RATE_LIMITED':
      return {
        title: 'Too many requests',
        message:
          message ||
          'You are sending requests too quickly. Please wait a moment and try again.',
        code,
        status: status || 429,
        canRetry: true,
      };
    default:
      break;
  }

  // Fall back on HTTP status
  if (status === 0 || status === null) {
    return {
      title: 'Connection problem',
      message:
        message ||
        'Could not complete the request. Check that the API is running.',
      code: code || 'NETWORK_ERROR',
      status,
      canRetry: true,
    };
  }

  if (status === 400) {
    return {
      title: 'Invalid request',
      message,
      code: code || 'VALIDATION_ERROR',
      status,
      canRetry: false,
    };
  }

  if (status === 404) {
    return {
      title: 'Not found',
      message,
      code: code || 'NOT_FOUND',
      status,
      canRetry: false,
    };
  }

  if (status === 503 || status === 502 || status === 504) {
    return {
      title: 'Service unavailable',
      message:
        message ||
        'The API or database is temporarily unavailable. Please try again.',
      code: code || 'DATABASE_UNAVAILABLE',
      status,
      canRetry: true,
    };
  }

  if (status >= 500) {
    return {
      title: 'Server error',
      message: 'Something went wrong on the server. Please try again later.',
      code: code || 'INTERNAL_ERROR',
      status,
      canRetry: true,
    };
  }

  return {
    title: 'Something went wrong',
    message,
    code,
    status,
    canRetry: true,
  };
}

/**
 * Strip anything that looks like secrets from client-displayed text.
 * @param {string} text
 */
export function sanitizeClientMessage(text) {
  return String(text || '')
    .replace(/password[=:]\s*\S+/gi, 'password=[REDACTED]')
    .replace(/:\/\/([^:@/]+):([^@/]+)@/g, '://$1:[REDACTED]@')
    .replace(/bolt(\+s)?s?:\/\/[^\s)'"]+/gi, 'bolt://[host]')
    .slice(0, 500);
}
