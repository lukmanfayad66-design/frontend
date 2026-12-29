'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Boxes, LoaderCircle, Plus, Truck } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { getOwnerListings, isListingLive } from '@/lib/listings';
import type { Listing } from '@/types';

export default function DashboardOverviewPage() {
  const { user, accessToken } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const firstName = user?.name.trim().split(/\s+/)[0] || 'there';

  const loadListings = useCallback(async (signal?: AbortSignal) => {
    if (!accessToken) return;
    setIsLoading(true);
    setError('');
    try {
      const result = await getOwnerListings(accessToken, signal);
      setListings(result);
    } catch (loadError) {
      if (signal?.aborted) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load your equipment.');
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadListings(controller.signal);
    return () => controller.abort();
  }, [loadListings]);

  const activeCount = listings.filter(isListingLive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Welcome back</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-primary">{firstName}, welcome to your dashboard</h1>
        </div>
        <Button asChild className="h-11 bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/dashboard/list-equipment">
            <Plus className="mr-2 h-4 w-4" /> Add Equipment
          </Link>
        </Button>
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive">{error}</p>
          <Button type="button" variant="outline" onClick={() => void loadListings()} className="shrink-0">
            Try again
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: 'Total listings', value: error ? '—' : listings.length, icon: Boxes },
          { label: 'Active listings', value: error ? '—' : activeCount, icon: Truck },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{label}</p>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              {isLoading ? (
                <LoaderCircle className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading listing count" />
              ) : (
                <p className="text-3xl font-bold tracking-tight text-primary">{value}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
