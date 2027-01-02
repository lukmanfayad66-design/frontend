export type OwnerNotificationKind =
  | 'welcome'
  | 'listing_created'
  | 'listing_hidden'
  | 'listing_restored'
  | 'password_changed'
  | 'account_changed'
  | 'account_restored';

export type OwnerNotification = {
  id: string;
  kind: OwnerNotificationKind;
  title: string;
  message: string;
  listing_id: string | null;
  created_at: string;
  read_at: string | null;
  href: string;
};

export type OwnerNotifications = {
  notifications: OwnerNotification[];
  unread_count: number;
};

export const OWNER_NOTIFICATIONS_UPDATED = 'stronghaul:owner-notifications-updated';

import { getApiError, getConnectionError, redirectToLoginForExpiredSession } from '@/lib/api-errors';

async function requestJson<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v1/notifications${path}`, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new Error(getConnectionError());
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { detail?: unknown } | null;
    if (response.status === 401) redirectToLoginForExpiredSession();
    const error = getApiError(response.status, body, 'Could not load your notifications. Please try again.', {
      authenticated: response.status === 401,
    });
    throw new Error(error.message);
  }

  return response.json() as Promise<T>;
}

export function getOwnerNotifications(accessToken: string) {
  return requestJson<OwnerNotifications>('', accessToken);
}

export function getOwnerUnreadCount(accessToken: string) {
  return requestJson<{ unread_count: number }>('/unread-count', accessToken);
}

export function markOwnerNotificationRead(accessToken: string, id: string) {
  return requestJson<OwnerNotification>(
    `/${encodeURIComponent(id)}/read`,
    accessToken,
    { method: 'PATCH' },
  );
}

export function markAllOwnerNotificationsRead(accessToken: string) {
  return requestJson<{ unread_count: number; read_at: string }>(
    '/read-all',
    accessToken,
    { method: 'POST' },
  );
}

export function notifyOwnerNotificationsUpdated() {
  window.dispatchEvent(new Event(OWNER_NOTIFICATIONS_UPDATED));
}
