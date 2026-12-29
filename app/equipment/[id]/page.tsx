'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, LoaderCircle, MapPin, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatListingPrice, getPublicListing, ListingApiError } from '@/lib/listings';
import type { Listing } from '@/types';

export default function EquipmentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUnavailable, setIsUnavailable] = useState(false);

  const loadListing = useCallback(async (signal?: AbortSignal) => {
    setError('');
    setIsUnavailable(false);
    setIsLoading(true);
    try {
      setListing(await getPublicListing(id, signal));
    } catch (loadError) {
      if (signal?.aborted) return;
      setListing(null);
      setIsUnavailable(loadError instanceof ListingApiError && loadError.status === 404);
      setError(loadError instanceof Error ? loadError.message : 'Could not load this listing.');
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    void loadListing(controller.signal);
    return () => controller.abort();
  }, [loadListing]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="-ml-3 mb-5 text-muted-foreground">
        <Link href="/browse"><ArrowLeft className="mr-2 h-4 w-4" /> Browse equipment</Link>
      </Button>

      {isLoading ? (
        <div role="status" className="flex min-h-72 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading listing
        </div>
      ) : listing ? (
        <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex min-h-64 items-center justify-center bg-secondary/60 text-primary/50 sm:min-h-80" aria-hidden="true">
            <Truck className="h-24 w-24" />
          </div>
          <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_280px]">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="text-accent">{listing.category}</Badge>
                <Badge className="bg-success/10 text-success hover:bg-success/10">Available</Badge>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-primary">{listing.title}</h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" /> {listing.location}
              </p>
              <h2 className="mt-8 text-lg font-semibold text-primary">Description</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{listing.description}</p>
            </div>
            <aside className="h-fit rounded-xl border border-border bg-background p-5">
              <p className="text-sm text-muted-foreground">Rental price</p>
              <p className="mt-2 text-2xl font-bold text-primary">{formatListingPrice(listing)}</p>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Contact and booking tools are not available yet.
              </p>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link href="/browse">Browse other equipment</Link>
              </Button>
            </aside>
          </div>
        </article>
      ) : (
        <div role="alert" className="rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-bold text-primary">
            {isUnavailable ? 'This listing is no longer available' : 'Could not load this listing'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          {!isUnavailable && (
            <Button type="button" variant="outline" onClick={() => void loadListing()} className="mt-4">Try again</Button>
          )}
          <Button asChild variant="link" className="mt-2"><Link href="/browse">Back to browse</Link></Button>
        </div>
      )}
    </div>
  );
}
