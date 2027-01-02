'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Flag, LoaderCircle, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AppSelect } from '@/components/ui/app-select';
import { ListingContactActions } from '@/components/equipment/listing-contact-actions';
import {
  formatListingPrice,
  getListingPhotoUrl,
  getPublicListing,
  ListingApiError,
  reportListing,
  type ListingReportReason,
} from '@/lib/listings';
import type { PublicListing } from '@/types';

export default function EquipmentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [listing, setListing] = useState<PublicListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [isReportFormOpen, setIsReportFormOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ListingReportReason>('incorrect_information');
  const [reportDetails, setReportDetails] = useState('');
  const [reportError, setReportError] = useState('');
  const [reportNotice, setReportNotice] = useState('');
  const [isReporting, setIsReporting] = useState(false);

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

  async function handleReportSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!listing) return;
    setIsReporting(true);
    setReportError('');
    setReportNotice('');
    try {
      await reportListing(listing.id, { reason: reportReason, details: reportDetails.trim() });
      setReportNotice('Report submitted. Thank you for flagging this listing.');
      toast.success('Report submitted. Thank you for flagging this listing.');
      setReportDetails('');
      setIsReportFormOpen(false);
    } catch (reportFailure) {
      const message = reportFailure instanceof Error ? reportFailure.message : 'Could not submit the report.';
      setReportError(message);
      toast.error(message);
    } finally {
      setIsReporting(false);
    }
  }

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
          {listing.photos?.length ? (
            <div className="grid gap-2 bg-secondary/60 p-2 sm:grid-cols-[2fr_1fr]">
              <div className="relative min-h-64 overflow-hidden rounded-lg sm:min-h-80">
                <Image
                  src={getListingPhotoUrl(listing.photos[0].secure_url, 1280, 960)}
                  alt={`${listing.title} photo 1`}
                  fill
                  sizes="(max-width: 640px) 100vw, 66vw"
                  className="object-cover"
                  priority
                />
              </div>
              {listing.photos.length > 1 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
                  {listing.photos.slice(1).map((photo, index) => (
                    <div key={photo.id} className="relative min-h-36 overflow-hidden rounded-lg sm:min-h-0">
                      <Image
                        src={getListingPhotoUrl(photo.secure_url, 640, 480)}
                        alt={`${listing.title} photo ${index + 2}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex min-h-64 items-center justify-center bg-secondary/60 text-primary/50 sm:min-h-80" aria-hidden="true">
              <Truck className="h-24 w-24" />
            </div>
          )}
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
              <div className="mt-8 rounded-xl border border-accent/30 bg-accent/5 p-4">
                <h2 className="flex items-center gap-2 font-semibold text-primary">
                  <ShieldCheck className="h-5 w-5 text-accent" /> Stay safe
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Verify the equipment, owner and rental terms before making arrangements. StrongHaul does not handle
                  rental payments or agreements. Report suspicious or inaccurate listings here.
                </p>
              </div>
              <div className="mt-5">
                {reportNotice && <p role="status" className="mb-3 text-sm text-success">{reportNotice}</p>}
                {reportError && <p role="alert" className="mb-3 text-sm text-destructive">{reportError}</p>}
                {!isReportFormOpen ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setReportError('');
                      setIsReportFormOpen(true);
                    }}
                  >
                    <Flag className="mr-2 h-4 w-4" /> Report listing
                  </Button>
                ) : (
                  <form onSubmit={handleReportSubmit} className="space-y-3 rounded-xl border border-border p-4">
                    <label htmlFor="report-reason" className="block text-sm font-medium text-foreground">Why are you reporting this listing?</label>
                    <AppSelect
                      id="report-reason"
                      value={reportReason}
                      onValueChange={(value) => setReportReason(value as ListingReportReason)}
                      options={[
                        { value: 'incorrect_information', label: 'Incorrect information' },
                        { value: 'unsafe', label: 'Safety concern' },
                        { value: 'inappropriate', label: 'Inappropriate content' },
                        { value: 'other', label: 'Other' },
                      ]}
                    />
                    <label htmlFor="report-details" className="block text-sm font-medium text-foreground">Details (optional)</label>
                    <textarea
                      id="report-details"
                      value={reportDetails}
                      onChange={(event) => setReportDetails(event.target.value)}
                      maxLength={1000}
                      placeholder="Describe the issue without sharing personal information"
                      rows={3}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit" disabled={isReporting}>
                        {isReporting ? 'Submitting...' : 'Submit report'}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setIsReportFormOpen(false)} disabled={isReporting}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
                <p className="mt-2 text-xs text-muted-foreground">Reports are rate-limited to help prevent abuse.</p>
              </div>
            </div>
            <aside className="h-fit rounded-xl border border-border bg-background p-5">
              <p className="text-sm text-muted-foreground">Rental price</p>
              <p className="mt-2 text-2xl font-bold text-primary">{formatListingPrice(listing)}</p>
              <ListingContactActions
                phone={listing.owner_phone}
                whatsappNumber={listing.owner_whatsapp_number}
                equipmentName={listing.title}
                className="mt-5"
              />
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
