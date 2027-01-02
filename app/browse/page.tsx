'use client';

import { useDeferredValue, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LoaderCircle, MapPin, Search, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AppSelect } from '@/components/ui/app-select';
import { ListingContactActions } from '@/components/equipment/listing-contact-actions';
import {
  formatListingPrice,
  getEquipmentTypes,
  getListingPhotoUrl,
  getPublicListingsPage,
  type PublicListingFilters,
  type PublicListingSort,
} from '@/lib/listings';
import type { PublicListing } from '@/types';
import { ghanaCities } from '@/lib/ghana-cities';

export default function BrowsePage() {
  const [listings, setListings] = useState<PublicListing[]>([]);
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [sortBy, setSortBy] = useState<PublicListingSort>('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [filtersReady, setFiltersReady] = useState(false);
  const [initializationAttempt, setInitializationAttempt] = useState(0);
  const [pageAttempt, setPageAttempt] = useState(0);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const requestVersion = useRef(0);
  const loadMoreController = useRef<AbortController | null>(null);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setIsLoading(true);
    void getEquipmentTypes(controller.signal)
      .then((types) => {
        if (controller.signal.aborted) return;
        setEquipmentTypes(types);
        const params = new URLSearchParams(window.location.search);
        const requestedType = params.get('type') ?? params.get('category');
        if (requestedType && types.includes(requestedType)) setSelectedType(requestedType);
        const city = params.get('city');
        if (city && ghanaCities.some((item) => item.name === city)) setSelectedCity(city);
        setFiltersReady(true);
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load equipment types.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [initializationAttempt]);

  useEffect(() => {
    if (!filtersReady) return;
    const controller = new AbortController();
    const version = ++requestVersion.current;
    loadMoreController.current?.abort();
    setIsLoading(true);
    setIsLoadingMore(false);
    setListings([]);
    setNextOffset(null);
    setError('');
    const filters: PublicListingFilters = {
      search: deferredSearchQuery,
      equipmentType: selectedType,
      location: selectedCity,
      sortBy,
    };
    void getPublicListingsPage(filters, 0, controller.signal)
      .then((page) => {
        if (controller.signal.aborted || requestVersion.current !== version) return;
        setListings(page.items);
        setNextOffset(page.next_offset);
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted && requestVersion.current === version) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load equipment listings.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted && requestVersion.current === version) setIsLoading(false);
      });
    return () => controller.abort();
  }, [deferredSearchQuery, filtersReady, pageAttempt, selectedCity, selectedType, sortBy]);

  async function loadMore() {
    if (nextOffset === null || isLoadingMore) return;
    const version = requestVersion.current;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setIsLoadingMore(true);
    setError('');
    try {
      const page = await getPublicListingsPage(
        {
          search: deferredSearchQuery,
          equipmentType: selectedType,
          location: selectedCity,
          sortBy,
        },
        nextOffset,
        controller.signal,
      );
      if (controller.signal.aborted || requestVersion.current !== version) return;
      setListings((current) => [...current, ...page.items]);
      setNextOffset(page.next_offset);
    } catch (loadError) {
      if (!controller.signal.aborted && requestVersion.current === version) {
        setError(loadError instanceof Error ? loadError.message : 'Could not load more listings.');
      }
    } finally {
      if (!controller.signal.aborted && requestVersion.current === version) setIsLoadingMore(false);
    }
  }

  function retry() {
    if (filtersReady) setPageAttempt((attempt) => attempt + 1);
    else setInitializationAttempt((attempt) => attempt + 1);
  }

  function clearFilters() {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedType('');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Browse Equipment</h1>
        <p className="mt-1 text-muted-foreground">
          {isLoading
            ? 'Loading available listings...'
            : `${listings.length} ${listings.length === 1 ? 'listing' : 'listings'} loaded${nextOffset !== null ? ' — more available' : ''}`}
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_190px_190px_190px]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search equipment or location"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-11 pl-10"
          />
        </div>
        <AppSelect
          ariaLabel="Filter by city"
          value={selectedCity}
          onValueChange={setSelectedCity}
          options={[
            { value: '', label: 'All locations' },
            ...ghanaCities.map(({ name }) => ({ value: name, label: name })),
          ]}
        />
        <AppSelect
          ariaLabel="Filter by equipment type"
          value={selectedType}
          onValueChange={setSelectedType}
          options={[
            { value: '', label: 'All equipment types' },
            ...equipmentTypes.map((type) => ({ value: type, label: type })),
          ]}
        />
        <AppSelect
          ariaLabel="Sort listings"
          value={sortBy}
          onValueChange={(value) => setSortBy(value as PublicListingSort)}
          options={[
            { value: 'newest', label: 'Newest first' },
            { value: 'price-low', label: 'Price: low to high' },
            { value: 'price-high', label: 'Price: high to low' },
          ]}
        />
      </div>

      {error && listings.length === 0 ? (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button type="button" variant="outline" onClick={retry} className="mt-4">Try again</Button>
        </div>
      ) : isLoading ? (
        <div role="status" className="flex min-h-56 items-center justify-center text-muted-foreground">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading equipment
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-lg font-medium text-foreground">
            {searchQuery || selectedCity || selectedType ? 'No listings match these filters' : 'No equipment is available yet'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery || selectedCity || selectedType ? 'Try changing your search or filters.' : 'Check back soon for equipment listed by owners.'}
          </p>
          {(searchQuery || selectedCity || selectedType) && (
            <Button type="button" variant="outline" onClick={clearFilters} className="mt-4">Clear filters</Button>
          )}
        </div>
      ) : (
        <>
          {error && (
            <div role="alert" className="mb-5 flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-destructive">{error}</p>
              <Button type="button" variant="outline" onClick={() => void loadMore()} disabled={isLoadingMore}>
                Try again
              </Button>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => <BrowseCard key={listing.id} listing={listing} />)}
          </div>
          {nextOffset !== null && (
            <div className="mt-8 flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => void loadMore()}
                disabled={isLoadingMore || isLoading}
                className="min-w-40"
              >
                {isLoadingMore
                  ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Loading more...</>
                  : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function BrowseCard({ listing }: { listing: PublicListing }) {
  const firstPhoto = listing.photos?.[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-secondary/60 text-primary/50">
        {firstPhoto ? (
          <Image
            src={getListingPhotoUrl(firstPhoto.secure_url, 480, 360)}
            alt={`${listing.title} equipment`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <Truck className="h-16 w-16" aria-hidden="true" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Badge variant="secondary" className="max-w-[75%] truncate text-accent">{listing.category}</Badge>
          <Badge className="shrink-0 bg-success/10 text-success hover:bg-success/10">Available</Badge>
        </div>
        <h2 className="line-clamp-2 text-lg font-semibold text-foreground">{listing.title}</h2>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" /> {listing.location}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="font-bold text-foreground">{formatListingPrice(listing)}</span>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href={`/equipment/${listing.id}`}>View details</Link>
          </Button>
        </div>
        <ListingContactActions
          phone={listing.owner_phone}
          whatsappNumber={listing.owner_whatsapp_number}
          equipmentName={listing.title}
          className="mt-3"
        />
      </div>
    </article>
  );
}
