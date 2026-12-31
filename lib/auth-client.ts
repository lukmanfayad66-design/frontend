export type AccountType = 'owner' | 'renter' | 'admin';

export const LEGAL_DOCUMENT_VERSION = 'draft-2026-12-31';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: AccountType;
  marketing_consent: boolean;
  auth_provider: string;
  is_email_verified: boolean;
  email_verified_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type RegistrationPayload = {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'owner';
  marketing_consent: boolean;
  terms_accepted: true;
  terms_version: string;
  privacy_version: string;
};

export type OwnerContact = {
  phone: string | null;
  whatsapp_number: string | null;
  contact_consent_at: string | null;
};

export type OwnerContactPayload = {
  phone: string;
  whatsapp_number: string | null;
  contact_consent: boolean;
};

export type AuthSession = {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
};

type AuthResponse = {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
  user: AuthUser;
};

export type AdminLoginChallenge = {
  admin_verification_required: true;
  email: string;
  expires_in_seconds: number;
  resend_after_seconds: number;
};

export type LoginResult = AuthSession | AdminLoginChallenge;

type RegisterResponse = {
  message: string;
  email: string;
  verification_required: boolean;
  expires_in_seconds: number;
  resend_after_seconds: number;
};

type ErrorBody = {
  detail?: unknown;
  code?: unknown;
  email?: unknown;
};

export class AuthApiError extends Error {
  status: number;
  code?: string;
  email?: string;

  constructor(message: string, status: number, code?: string, email?: string) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
    this.email = email;
  }
}

const apiBasePath = '/api/v1';

function validationMessage(item: unknown) {
  if (!item || typeof item !== 'object') return '';
  const entry = item as Record<string, unknown>;
  if (typeof entry.message === 'string') return entry.message;
  return typeof entry.msg === 'string' ? entry.msg : '';
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBasePath}${path}`, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        'X-Client-Type': 'web',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new AuthApiError('Could not reach the authentication service. Check that the backend is running.', 0);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as ErrorBody | null;
    const detail = body?.detail;
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map(validationMessage).filter(Boolean).join(' ')
        : 'Authentication request failed.';
    throw new AuthApiError(
      message,
      response.status,
      typeof body?.code === 'string' ? body.code : undefined,
      typeof body?.email === 'string' ? body.email : undefined,
    );
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function toSession(response: AuthResponse): AuthSession {
  return {
    accessToken: response.access_token,
    expiresIn: response.expires_in,
    user: response.user,
  };
}

async function getCsrfToken() {
  const result = await requestJson<{ csrf_token: string | null }>('/auth/csrf');
  return result.csrf_token;
}

export async function registerAccount(payload: RegistrationPayload) {
  return requestJson<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyEmailRequest(email: string, code: string): Promise<AuthSession> {
  const response = await requestJson<AuthResponse>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
  return toSession(response);
}

export async function resendVerificationCode(email: string) {
  return requestJson<{ message: string }>('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function signInRequest(email: string, password: string): Promise<LoginResult> {
  const response = await requestJson<AuthResponse | AdminLoginChallenge>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if ('admin_verification_required' in response) return response;
  return toSession(response);
}

export async function verifyAdminLoginRequest(email: string, code: string): Promise<AuthSession> {
  const response = await requestJson<AuthResponse>('/auth/admin/verify-login', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
  return toSession(response);
}

export function getAdminSession(accessToken: string) {
  return requestJson<{ role: 'admin' }>('/admin/session', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function googleSignInRequest(
  idToken: string,
  termsAccepted: boolean,
  phone?: string,
): Promise<AuthSession> {
  const response = await requestJson<AuthResponse>('/auth/google', {
    method: 'POST',
    body: JSON.stringify({
      id_token: idToken,
      terms_accepted: termsAccepted,
      terms_version: LEGAL_DOCUMENT_VERSION,
      privacy_version: LEGAL_DOCUMENT_VERSION,
      ...(phone ? { phone } : {}),
    }),
  });
  return toSession(response);
}

export async function refreshAuthSession(): Promise<AuthSession | null> {
  const csrfToken = await getCsrfToken();
  if (!csrfToken) return null;

  try {
    const response = await requestJson<AuthResponse>('/auth/refresh', {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
    });
    return toSession(response);
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) return null;
    throw error;
  }
}

export async function signOutRequest() {
  const csrfToken = await getCsrfToken();
  if (!csrfToken) return;

  await requestJson<void>('/auth/logout', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
  });
}

export function getOwnerContact(accessToken: string) {
  return requestJson<OwnerContact>('/users/me/contact', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function updateOwnerContact(accessToken: string, payload: OwnerContactPayload) {
  return requestJson<OwnerContact>('/users/me/contact', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export type AccountDeletionChallenge = {
  confirmation_token: string;
  expires_in_seconds: number;
};

export type AccountDeletionReauthentication = {
  password?: string;
  google_id_token?: string;
};

export function reauthenticateAccountDeletion(
  accessToken: string,
  payload: AccountDeletionReauthentication,
) {
  return requestJson<AccountDeletionChallenge>('/users/me/deletion/reauthenticate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export function deleteAccountRequest(accessToken: string, confirmationToken: string) {
  return requestJson<void>('/users/me', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ confirmation_token: confirmationToken }),
  });
}
