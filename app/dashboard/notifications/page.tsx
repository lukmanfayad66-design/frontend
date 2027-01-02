'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import {
  getOwnerNotifications,
  markAllOwnerNotificationsRead,
  markOwnerNotificationRead,
  notifyOwnerNotificationsUpdated,
  type OwnerNotification,
} from '@/lib/notifications';

export default function NotificationsPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [notifications, setNotifications] = useState<OwnerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    let checking = false;
    const load = async () => {
      if (checking) return;
      checking = true;
      try {
        const result = await getOwnerNotifications(accessToken);
        if (!active) return;
        setNotifications(result.notifications);
        setUnreadCount(result.unread_count);
        setError('');
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load your notifications. Please try again.',
          );
        }
      } finally {
        checking = false;
        if (active) setLoading(false);
      }
    };
    void load();
    const interval = window.setInterval(() => void load(), 60_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [accessToken]);

  async function openNotification(notification: OwnerNotification) {
    if (!accessToken) return;
    if (notification.read_at === null) {
      setPendingId(notification.id);
      setError('');
      try {
        const updated = await markOwnerNotificationRead(accessToken, notification.id);
        setNotifications((current) =>
          current.map((item) => item.id === updated.id ? updated : item),
        );
        setUnreadCount((count) => Math.max(0, count - 1));
        notifyOwnerNotificationsUpdated();
        toast.success('Notification marked as read.');
      } catch (markError) {
        const message = markError instanceof Error
          ? markError.message
          : 'Could not mark this notification as read.';
        setError(
          message,
        );
        toast.error(message);
        setPendingId(null);
        return;
      }
      setPendingId(null);
    }
    router.push(notification.href);
  }

  async function markOneRead(notification: OwnerNotification) {
    if (!accessToken || notification.read_at !== null) return;
    setPendingId(notification.id);
    setError('');
    try {
      const updated = await markOwnerNotificationRead(accessToken, notification.id);
      setNotifications((current) =>
        current.map((item) => item.id === updated.id ? updated : item),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      notifyOwnerNotificationsUpdated();
      toast.success('Notification marked as read.');
    } catch (markError) {
      const message = markError instanceof Error
        ? markError.message
        : 'Could not mark this notification as read.';
      setError(
        message,
      );
      toast.error(message);
    } finally {
      setPendingId(null);
    }
  }

  async function markAllRead() {
    if (!accessToken || unreadCount === 0) return;
    setMarkingAll(true);
    setError('');
    try {
      const result = await markAllOwnerNotificationsRead(accessToken);
      setNotifications((current) =>
        current.map((item) => ({ ...item, read_at: item.read_at ?? result.read_at })),
      );
      setUnreadCount(result.unread_count);
      notifyOwnerNotificationsUpdated();
      toast.success('All notifications marked as read.');
    } catch (markError) {
      const message = markError instanceof Error
        ? markError.message
        : 'Could not mark your notifications as read.';
      setError(
        message,
      );
      toast.error(message);
    } finally {
      setMarkingAll(false);
    }
  }

  async function reloadNotifications() {
    if (!accessToken) return;
    setLoading(true);
    setError('');
    try {
      const result = await getOwnerNotifications(accessToken);
      setNotifications(result.notifications);
      setUnreadCount(result.unread_count);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Could not load your notifications. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Account</p>
          <h1 className="mt-2 text-3xl font-bold text-primary">Notifications</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Updates about your equipment and StrongHaul account.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void markAllRead()}
          disabled={unreadCount === 0 || markingAll}
        >
          {markingAll
            ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            : <CheckCheck className="mr-2 h-4 w-4" />}
          Mark all as read
        </Button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading notifications...
        </div>
      ) : error && notifications.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">Your notifications could not be loaded.</p>
          <Button type="button" variant="outline" onClick={() => void reloadNotifications()} className="mt-4">
            Try again
          </Button>
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Bell className="mx-auto h-10 w-10 text-muted-foreground/60" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-primary">You&apos;re all caught up</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            New updates about your account and equipment will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {notifications.map((notification) => {
              const isPending = pendingId === notification.id;
              return (
                <li key={notification.id} className={notification.read_at ? '' : 'bg-accent/[0.04]'}>
                  <div className="flex items-start gap-4 px-4 py-5 sm:px-6">
                    <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notification.read_at ? 'bg-transparent' : 'bg-accent'}`} aria-label={notification.read_at ? 'Read' : 'Unread'} />
                    <button
                      type="button"
                      onClick={() => void openNotification(notification)}
                      disabled={isPending}
                      className="min-w-0 flex-1 text-left disabled:opacity-70"
                    >
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold text-primary">{notification.title}</span>
                        <time className="text-xs text-muted-foreground" dateTime={notification.created_at}>
                          {new Date(notification.created_at).toLocaleString()}
                        </time>
                      </span>
                      <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                        {notification.message}
                      </span>
                    </button>
                    {isPending ? (
                      <LoaderCircle className="mt-1 h-4 w-4 shrink-0 animate-spin text-muted-foreground" aria-label="Updating notification" />
                    ) : notification.read_at === null ? (
                      <button
                        type="button"
                        onClick={() => void markOneRead(notification)}
                        className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-accent hover:bg-accent/10"
                      >
                        Mark read
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <p className="sr-only" aria-live="polite">{unreadCount} unread notifications</p>
    </div>
  );
}
