'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LoaderCircle, MapPin, Search, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ListingContactActions } from '@/components/equipment/listing-contact-actions';
import {
  formatListingPrice,
  getEquipmentTypes,
  getListingPhotoUrl,
  getPublicListings,
  resolveListingEquipmentType,
} from '@/lib/listings';
import type { PublicListing } from '@/types';
import { ghanaCities } from '@/lib/ghana-cities';

export default function BrowsePage() {
  const [listings, setListings] = useState<PublicListing[]>([]);
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high'>('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  async function loadListings(signal?: AbortSignal) {
    setError('');
    setIsLoading(true);
    try {
      const [availableListings, types] = await Promise.all([
        getPublicListings(signal),
        getEquipmentTypes(signal),
      ]);
      if (signal?.aborted) return;
      setListings(availableListings);
      setEquipmentTypes(types);
      const params = new URLSearchParams(window.location.search);
      const requestedType = params.get('type') ?? params.get('category');
      if (requestedType && types.includes(requestedType)) setSelectedType(requestedType);
    } catch (loadError) {
      if (signal?.aborted) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load equipment listings.');
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(window.location.search);
    const city = params.get('city');
    if (city && ghanaCities.some((item) => item.name === city)) setSelectedCity(city);
    void loadListings(controller.signal);
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const query = deferredSearchQuery.trim().toLowerCase();
    const results = listings.filter((listing) => {
      const searchable = `${listing.title} ${listing.category} ${listing.location} ${listing.description}`.toLowerCase();
      return (!query || searchable.includes(query))
        && (!selectedCity || listing.location.toLowerCase().includes(selectedCity.toLowerCase()))
        && (!selectedType || resolveListingEquipmentType(listing, equipmentTypes) === selectedType);
    });

    return results.sort((a, b) => {
      if (sortBy === 'price-low' || sortBy === 'price-high') {
        if (a.price === null || a.price_unit === null) {
          return b.price === null || b.price_unit === null ? 0 : 1;
        }
        if (b.price === null || b.price_unit === null) return -1;
        const unitOrder = a.price_unit.localeCompare(b.price_unit);
        if (unitOrder !== 0) return unitOrder;
        const priceDiff = Number(a.price) - Number(b.price);
        return sortBy === 'price-low' ? priceDiff : -priceDiff;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [deferredSearchQuery, equipmentTypes, listings, selectedType, selectedCity, sortBy]);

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
          {isLoading ? 'Loading available listings...' : `${filtered.length} ${filtered.length === 1 ? 'listing' : 'listings'} available`}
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
        <select aria-label="Filter by city" value={selectedCity} onChange={(event) => setSelectedCity(event.target.value)} className="h-11 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All locations</option>
          {ghanaCities.map(({ name }) => <option key={name} value={name}>{name}</option>)}
        </select>
        <select aria-label="Filter by equipment type" value={selectedType} onChange={(event) => setSelectedType(event.target.value)} className="h-11 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All equipment types</option>
          {equipmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
        <select aria-label="Sort listings" value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="h-11 rounded-md border border-input bg-background px-3 text-sm">
          <option value="newest">Newest first</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button type="button" variant="outline" onClick={() => void loadListings()} className="mt-4">Try again</Button>
        </div>
      ) : isLoading ? (
        <div role="status" className="flex min-h-56 items-center justify-center text-muted-foreground">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading equipment
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-lg font-medium text-foreground">
            {listings.length === 0 ? 'No equipment is available yet' : 'No listings match these filters'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {listings.length === 0 ? 'Check back soon for equipment listed by owners.' : 'Try changing your search or filters.'}
          </p>
          {(searchQuery || selectedCity || selectedType) && (
            <Button type="button" variant="outline" onClick={clearFilters} className="mt-4">Clear filters</Button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((listing) => <BrowseCard key={listing.id} listing={listing} />)}
        </div>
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
