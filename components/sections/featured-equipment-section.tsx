'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, LoaderCircle, MapPin, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ListingContactActions } from '@/components/equipment/listing-contact-actions';
import { fadeInUp, staggerContainer, transition } from '@/lib/animations';
import { formatListingPrice, getListingPhotoUrl, getPublicListings } from '@/lib/listings';
import type { PublicListing } from '@/types';

export function FeaturedEquipmentSection() {
  const [listings, setListings] = useState<PublicListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadListings(signal?: AbortSignal) {
    setError('');
    setIsLoading(true);
    try {
      setListings((await getPublicListings(signal)).slice(0, 4));
    } catch (loadError) {
      if (signal?.aborted) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load featured equipment.');
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void loadListings(controller.signal);
    return () => controller.abort();
  }, []);

  return (
    <section className="bg-secondary/50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="secondary" className="mb-3 text-accent">Equipment listings</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Available equipment
            </h2>
          </div>
          <Button asChild variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
            <Link href="/browse">View all listings <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>

        {error ? (
          <div role="alert" className="mt-8 rounded-xl border border-destructive/30 bg-card p-6 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <Button type="button" variant="outline" onClick={() => void loadListings()} className="mt-4">Try again</Button>
          </div>
        ) : isLoading ? (
          <div role="status" className="flex min-h-48 items-center justify-center text-muted-foreground">
            <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> Loading equipment
          </div>
        ) : listings.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No equipment listings are available yet.
          </p>
        ) : (
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {listings.map((listing) => (
              <motion.article
                key={listing.id}
                variants={fadeInUp}
                transition={transition}
                className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-xl"
              >
                <div className="relative flex aspect-[4/3] items-center justify-center bg-secondary/60 text-primary/50">
                  {listing.photos?.[0] ? (
                    <Image
                      src={getListingPhotoUrl(listing.photos[0].secure_url, 480, 360)}
                      alt={`${listing.title} equipment`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <Truck className="h-14 w-14" aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <Badge variant="secondary" className="mb-2 w-fit text-accent">{listing.category}</Badge>
                  <h3 className="line-clamp-2 text-base font-semibold text-foreground">{listing.title}</h3>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" /> {listing.location}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <span className="text-sm font-bold text-foreground">{formatListingPrice(listing)}</span>
                    <Button asChild size="sm" variant="outline"><Link href={`/equipment/${listing.id}`}>View</Link></Button>
                  </div>
                  <ListingContactActions
                    phone={listing.owner_phone}
                    whatsappNumber={listing.owner_whatsapp_number}
                    equipmentName={listing.title}
                    className="mt-3"
                  />
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
