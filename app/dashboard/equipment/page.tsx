'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Eye, LoaderCircle, PencilLine, Plus, Power, SearchX } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { formatListingPrice, getOwnerListings, isListingLive, setListingActive } from '@/lib/listings';
import type { Listing } from '@/types';

export default function DashboardEquipmentPage() {
  const searchParams = useSearchParams();
  const wasSaved = searchParams.get('saved') === '1';
  const { accessToken } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [listingToDeactivate, setListingToDeactivate] = useState<Listing | null>(null);

  const loadListings = useCallback(async (signal?: AbortSignal) => {
    if (!accessToken) return;
    setError('');
    setIsLoading(true);
    try {
      setListings(await getOwnerListings(accessToken, signal));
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
  }, [loadListings, wasSaved]);

  async function handleToggle(listing: Listing, active: boolean) {
    if (!accessToken) return;
    setPendingId(listing.id);
    setError('');
    try {
      const updated = await setListingActive(accessToken, listing, active);
      setListings((current) => current.map((item) => item.id === updated.id ? updated : item));
      toast.success(active ? 'Listing activated.' : 'Listing deactivated.');
    } catch (actionError) {
      const message = actionError instanceof Error ? actionError.message : 'Could not update this listing.';
      setError(message);
      toast.error(message);
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Equipment management</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-primary">My Equipment</h1>
        </div>
        <Button asChild className="h-11 bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/dashboard/list-equipment">
            <Plus className="mr-2 h-4 w-4" /> Add Equipment
          </Link>
        </Button>
      </div>

      {wasSaved && (
        <p role="status" className="rounded-lg bg-success/10 p-3 text-sm text-success">
          Listing changes saved.
        </p>
      )}

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-destructive">{error}</p>
          <Button type="button" variant="outline" onClick={() => void loadListings()} className="shrink-0">
            Try again
          </Button>
        </div>
      )}

      {listings.some((listing) => listing.is_active && listing.is_public === false) && (
        <p className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm leading-6 text-foreground">
          Active listings stay hidden until you add a phone number and consent to showing your contact details in{' '}
          <Link href="/dashboard/settings" className="font-semibold text-primary underline underline-offset-4">
            Owner Profile
          </Link>.
        </p>
      )}

      {isLoading ? (
        <div role="status" className="flex min-h-56 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading your equipment
        </div>
      ) : error && listings.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">Your equipment could not be loaded.</p>
          <Button type="button" variant="outline" onClick={() => void loadListings()} className="mt-4">Try again</Button>
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary">
            <SearchX className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-primary">No equipment listed yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Add your first listing to start sharing your equipment with renters.
          </p>
          <Button asChild className="mt-5 h-11 bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/dashboard/list-equipment">Add Equipment</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {listings.map((listing) => {
            const isLive = isListingLive(listing);
            const reviewStatus = listing.review_status;
            const restricted = ['pending', 'rejected', 'suspended'].includes(
              reviewStatus?.toLowerCase() ?? '',
            );
            const contactHidden = listing.is_active && listing.is_public === false;
            const statusLabel = restricted
              ? reviewStatus
              : contactHidden
                ? 'Hidden: contact consent required'
              : listing.is_active
                ? 'Active'
                : 'Inactive';

            return (
              <article key={listing.id} className="rounded-2xl border border-border bg-card shadow-sm">
                <div className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-primary">{listing.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{listing.category} · {listing.location}</p>
                      <p className="mt-3 text-lg font-semibold text-primary">{formatListingPrice(listing)}</p>
                    </div>
                    <Badge className={isLive
                      ? 'w-fit bg-success/10 text-success hover:bg-success/10'
                      : restricted
                        ? 'w-fit bg-destructive/10 capitalize text-destructive hover:bg-destructive/10'
                        : 'w-fit bg-secondary text-muted-foreground hover:bg-secondary'
                    }>
                      {statusLabel}
                    </Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-4 text-sm">
                    <span className="font-medium text-primary">Review status</span>
                    <span className="text-muted-foreground">
                      {reviewStatus || 'Not provided by the listing service'}
                    </span>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {isLive && (
                      <Button asChild variant="outline" className="h-10 border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                        <Link href={`/equipment/${listing.id}`}>
                          <Eye className="mr-2 h-4 w-4" /> View listing
                        </Link>
                      </Button>
                    )}
                    <Button asChild variant="outline" className="h-10 border-border hover:bg-secondary">
                      <Link href={`/dashboard/list-equipment?id=${encodeURIComponent(listing.id)}`}>
                        <PencilLine className="mr-2 h-4 w-4" /> Edit listing
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      onClick={() => listing.is_active
                        ? setListingToDeactivate(listing)
                        : void handleToggle(listing, true)}
                      disabled={pendingId === listing.id || (!listing.is_active && restricted)}
                      variant="outline"
                      className="h-10 border-border text-muted-foreground hover:bg-secondary"
                    >
                      {pendingId === listing.id
                        ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Updating...</>
                        : <><Power className="mr-2 h-4 w-4" /> {listing.is_active ? 'Deactivate' : 'Activate'}</>}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <AlertDialog
        open={listingToDeactivate !== null}
        onOpenChange={(open) => {
          if (!open && pendingId === null) setListingToDeactivate(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              {listingToDeactivate?.title} will no longer appear in public browsing. You can activate it again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pendingId !== null} className="w-full sm:w-auto">Keep active</AlertDialogCancel>
            <AlertDialogAction
              disabled={pendingId !== null}
              onClick={(event) => {
                event.preventDefault();
                if (listingToDeactivate) {
                  void handleToggle(listingToDeactivate, false).finally(() => setListingToDeactivate(null));
                }
              }}
              className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
            >
              {pendingId ? 'Deactivating...' : 'Deactivate listing'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
