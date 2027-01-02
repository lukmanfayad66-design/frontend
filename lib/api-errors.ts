export type ApiFieldErrors = Record<string, string>;

type ApiErrorBody = {
  detail?: unknown;
};

function getDetailMessages(detail: unknown) {
  if (typeof detail === 'string') return { message: detail, fieldErrors: {} };
  if (!Array.isArray(detail)) return { message: '', fieldErrors: {} };

  const fieldErrors: ApiFieldErrors = {};
  const messages: string[] = [];
  for (const item of detail) {
    if (!item || typeof item !== 'object') continue;
    const error = item as Record<string, unknown>;
    const field = typeof error.field === 'string' ? error.field : '';
    const message = typeof error.message === 'string'
      ? error.message
      : typeof error.msg === 'string'
        ? error.msg
        : '';
    if (!message) continue;
    messages.push(message);
    if (field) fieldErrors[field] = message;
  }
  return { message: messages.join(' '), fieldErrors };
}

export function getApiError(
  status: number,
  body: ApiErrorBody | null,
  fallback: string,
  options: { authenticated?: boolean } = {},
) {
  const { message: detail, fieldErrors } = getDetailMessages(body?.detail);
  if (status === 401 && options.authenticated) {
    return {
      message: 'Your session has expired. Sign in again to continue.',
      fieldErrors,
    };
  }
  if (status === 401) return { message: detail || fallback, fieldErrors };
  if (status === 413) {
    return { message: 'This file is too large. Choose a smaller file and try again.', fieldErrors };
  }
  if (status === 429) {
    return { message: 'Too many attempts. Please wait a moment before trying again.', fieldErrors };
  }
  if (status >= 500) {
    return { message: 'The server is temporarily unavailable. Please try again shortly.', fieldErrors };
  }
  return { message: detail || fallback, fieldErrors };
}

export function getConnectionError() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'No internet connection. Check your connection and try again.';
  }
  return 'Could not reach the StrongHaul server. It may be temporarily unavailable.';
}

export function redirectToLoginForExpiredSession() {
  if (typeof window !== 'undefined') {
    window.location.assign('/login?reason=session-expired');
  }
}
