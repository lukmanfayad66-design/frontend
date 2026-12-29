'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, LoaderCircle } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { getOwnerListing, createListing, updateListing, type ListingPayload } from '@/lib/listings';
import type { Listing, PriceUnit } from '@/types';

const categories = [
  'Excavators',
  'Dump Trucks',
  'Bulldozers',
  'Wheel Loaders',
  'Cranes',
  'Forklifts',
  'Skid Steers',
  'Telehandlers',
  'Concrete Mixers',
  'Logistics Trucks',
  'Other',
];

export default function ListEquipmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingId = searchParams.get('id');
  const { accessToken } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('day');
  const [isLoading, setIsLoading] = useState(Boolean(listingId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const loadListing = useCallback(async (signal?: AbortSignal) => {
    if (!listingId || !accessToken) return;
    setIsLoading(true);
    setError('');
    try {
      const listing: Listing = await getOwnerListing(accessToken, listingId, signal);
      if (signal?.aborted) return;
      setTitle(listing.title);
      setCategory(listing.category);
      setDescription(listing.description);
      setLocation(listing.location);
      setPrice(listing.price);
      setPriceUnit(listing.price_unit);
    } catch (loadError) {
      if (signal?.aborted) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load this listing.');
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [accessToken, listingId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadListing(controller.signal);
    return () => controller.abort();
  }, [loadListing]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) {
      setError('Your session has expired. Sign in again to save this listing.');
      return;
    }
    setIsSaving(true);
    setError('');
    const payload: ListingPayload = {
      title,
      category,
      description,
      location,
      price,
      price_unit: priceUnit,
    };
    try {
      if (listingId) {
        await updateListing(accessToken, listingId, payload);
      } else {
        await createListing(accessToken, payload);
      }
      router.push('/dashboard/equipment');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this listing.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" className="-ml-3 mb-3 text-muted-foreground">
          <Link href="/dashboard/equipment"><ArrowLeft className="mr-2 h-4 w-4" /> My Equipment</Link>
        </Button>
        <p className="text-sm font-medium text-muted-foreground">Equipment management</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-primary">
          {listingId ? 'Edit Equipment' : 'Add Equipment'}
        </h1>
      </div>

      {isLoading ? (
        <div role="status" className="flex min-h-48 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading listing
        </div>
      ) : listingId && error ? (
        <div role="alert" className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Button type="button" variant="outline" onClick={() => void loadListing()}>Try again</Button>
            <Button asChild variant="outline"><Link href="/dashboard/equipment">My Equipment</Link></Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
          {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

          <label className="block text-sm font-medium text-primary">
            Title
            <input required minLength={2} maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" />
          </label>

          <label className="block text-sm font-medium text-primary">
            Category
            <select required value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
            {!categories.includes(category) && <option value={category}>{category}</option>}
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>

          <label className="block text-sm font-medium text-primary">
            Description
            <textarea required minLength={1} maxLength={4000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </label>

          <label className="block text-sm font-medium text-primary">
            Location
            <input required minLength={2} maxLength={200} value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or area" className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" />
          </label>

          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <label className="block text-sm font-medium text-primary">
              Price (GH₵)
              <input required type="number" min="0.01" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" />
            </label>
            <label className="block text-sm font-medium text-primary">
              Price unit
              <select value={priceUnit} onChange={(event) => setPriceUnit(event.target.value === 'hour' ? 'hour' : 'day')} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="hour">Per hour</option>
                <option value="day">Per day</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button asChild type="button" variant="outline" className="h-11">
              <Link href="/dashboard/equipment">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isSaving} className="h-11 bg-accent text-accent-foreground hover:bg-accent/90">
              {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? 'Saving...' : listingId ? 'Save changes' : 'Create listing'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
