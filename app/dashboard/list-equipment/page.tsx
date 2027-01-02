'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, LoaderCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth/auth-provider';
import { AppSelect } from '@/components/ui/app-select';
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
import {
  createListing,
  deleteOwnerListingPhoto,
  getEquipmentTypes,
  getListingPhotoUrl,
  getOwnerListing,
  getOwnerListingPhotos,
  requiresContactForPrice,
  resolveListingEquipmentType,
  updateListing,
  uploadOwnerListingPhoto,
  ListingApiError,
  type ListingPayload,
} from '@/lib/listings';
import type { Listing, ListingPhoto, PriceUnit } from '@/types';

export default function ListEquipmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingId = searchParams.get('id');
  const { accessToken } = useAuth();
  const [title, setTitle] = useState('');
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [equipmentType, setEquipmentType] = useState('');
  const [otherEquipmentType, setOtherEquipmentType] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('day');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<ListingPhoto[]>([]);
  const [photoLimit, setPhotoLimit] = useState<number | null>(null);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [photoNotice, setPhotoNotice] = useState('');
  const [photoToDelete, setPhotoToDelete] = useState<ListingPhoto | null>(null);

  function clearFieldError(...fields: string[]) {
    setFieldErrors((current) => {
      const next = { ...current };
      fields.forEach((field) => delete next[field]);
      return next;
    });
  }

  const loadListing = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError('');
    try {
      const types = await getEquipmentTypes(signal);
      let listing: Listing | null = null;
      let photoCollection: Awaited<ReturnType<typeof getOwnerListingPhotos>> | null = null;
      if (listingId && accessToken) {
        [listing, photoCollection] = await Promise.all([
          getOwnerListing(accessToken, listingId, signal),
          getOwnerListingPhotos(accessToken, listingId, signal),
        ]);
      }
      if (signal?.aborted) return;
      setEquipmentTypes(types);
      if (listing && photoCollection) {
        const type = resolveListingEquipmentType(listing, types);
        setTitle(listing.title);
        setEquipmentType(type);
        setOtherEquipmentType(type === 'Other' && listing.category !== 'Other' ? listing.category : '');
        setDescription(listing.description);
        setLocation(listing.location);
        setPrice(listing.price ?? '');
        setPriceUnit(listing.price_unit ?? 'day');
        setPhotos(photoCollection.photos);
        setPhotoLimit(photoCollection.max_photos);
      } else if (!listingId) {
        setEquipmentType(types[0] ?? '');
      }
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
    if (isUploadingPhotos || deletingPhotoId !== null) {
      setError('Wait for photo changes to finish before saving this listing.');
      return;
    }
    if (photoError) return;
    if (!accessToken) {
      setError('Your session has expired. Sign in again to save this listing.');
      return;
    }
    setIsSaving(true);
    setError('');
    setFieldErrors({});
    const payload: ListingPayload = {
      title,
      equipment_type: equipmentType,
      ...(equipmentType === 'Other' ? { other_equipment_type: otherEquipmentType.trim() } : {}),
      description,
      location,
      price: requiresContactForPrice(equipmentType) ? null : price,
      price_unit: requiresContactForPrice(equipmentType) ? null : priceUnit,
    };
    try {
      if (listingId) {
        await updateListing(accessToken, listingId, payload);
        toast.success('Listing changes saved.');
        router.push('/dashboard/equipment?saved=1');
      } else {
        const created = await createListing(accessToken, payload);
        toast.success('Listing created.');
        router.push(
          `/dashboard/list-equipment?id=${encodeURIComponent(created.id)}&created=1`,
        );
      }
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Could not save this listing.';
      setError(message);
      if (saveError instanceof ListingApiError) setFieldErrors(saveError.fieldErrors);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePhotoSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files ?? []);
    input.value = '';
    setPhotoError('');
    setPhotoNotice('');
    setError('');

    if (!listingId || !accessToken || photoLimit === null) {
      setPhotoError('Save the listing before adding photos.');
      return;
    }

    if (photos.length + selectedFiles.length > photoLimit) {
      const message = `You can add ${photoLimit} photos total. Remove a photo before adding another.`;
      setPhotoError(message);
      toast.error(message);
      return;
    }

    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const maxSizeBytes = 5 * 1024 * 1024;
    const invalidFile = selectedFiles.find(
      (file) => !allowedTypes.has(file.type) || file.size === 0 || file.size > maxSizeBytes,
    );
    if (invalidFile) {
      const message = 'Photos must be JPG, PNG, or WebP and no larger than 5 MB each.';
      setPhotoError(message);
      toast.error(message);
      return;
    }

    setIsUploadingPhotos(true);
    try {
      let collection = { photos, max_photos: photoLimit };
      for (const file of selectedFiles) {
        collection = await uploadOwnerListingPhoto(accessToken, listingId, file);
        setPhotos(collection.photos);
        setPhotoLimit(collection.max_photos);
      }
      if (selectedFiles.length > 0) {
        setPhotoNotice('Photo upload complete.');
        toast.success('Photo upload complete.');
      }
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : 'Could not upload these photos.';
      setPhotoError(message);
      toast.error(message);
    } finally {
      setIsUploadingPhotos(false);
    }
  }

  async function handlePhotoDelete(photoId: string) {
    if (!accessToken || !listingId) return;
    setDeletingPhotoId(photoId);
    setPhotoError('');
    setPhotoNotice('');
    setError('');
    try {
      const collection = await deleteOwnerListingPhoto(accessToken, listingId, photoId);
      setPhotos(collection.photos);
      setPhotoLimit(collection.max_photos);
      setPhotoNotice('Photo deleted.');
      toast.success('Photo deleted.');
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : 'Could not delete this photo.';
      setPhotoError(message);
      toast.error(message);
    } finally {
      setDeletingPhotoId(null);
      setPhotoToDelete(null);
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

      {listingId && searchParams.get('created') === '1' && (
        <div className="flex flex-col gap-3 rounded-xl border border-success/30 bg-success/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" className="text-sm font-medium text-success">
            Listing created. Now add photos.
          </p>
          <Button asChild variant="outline" className="h-10 border-success/30 text-success">
            <Link href="/dashboard/equipment">Done</Link>
          </Button>
        </div>
      )}

      {isLoading ? (
        <div role="status" className="flex min-h-48 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> {listingId ? 'Loading listing' : 'Loading equipment types'}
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
          {error && (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
              {!listingId && equipmentTypes.length === 0 && (
                <Button type="button" variant="outline" onClick={() => void loadListing()} className="ml-3">
                  Try again
                </Button>
              )}
            </div>
          )}
          <label className="block text-sm font-medium text-primary">
            Title
            <input id="listing-title" required minLength={2} maxLength={160} value={title} onChange={(event) => { setTitle(event.target.value); clearFieldError('title'); }} aria-invalid={Boolean(fieldErrors.title)} aria-describedby={fieldErrors.title ? 'listing-title-error' : undefined} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" />
            {fieldErrors.title && <span id="listing-title-error" role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.title}</span>}
          </label>

          <label className="block text-sm font-medium text-primary">
            Equipment type
            <AppSelect
              required
              value={equipmentType}
              onValueChange={(nextEquipmentType) => {
                if (
                  requiresContactForPrice(nextEquipmentType)
                  !== requiresContactForPrice(equipmentType)
                ) {
                  setPrice('');
                  setPriceUnit('day');
                }
                setEquipmentType(nextEquipmentType);
                if (nextEquipmentType !== 'Other') setOtherEquipmentType('');
                clearFieldError('equipment_type');
              }}
              triggerClassName="mt-2"
              options={equipmentTypes.map((item) => ({ value: item, label: item }))}
            />
            {fieldErrors.equipment_type && <span role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.equipment_type}</span>}
          </label>

          {equipmentType === 'Other' && (
            <label className="block text-sm font-medium text-primary">
              Specify equipment type
              <input
                required
                minLength={2}
                maxLength={80}
                value={otherEquipmentType}
                onChange={(event) => { setOtherEquipmentType(event.target.value); clearFieldError('other_equipment_type'); }}
                className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
              {fieldErrors.other_equipment_type && <span role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.other_equipment_type}</span>}
            </label>
          )}

          <label className="block text-sm font-medium text-primary">
            Description
            <textarea id="listing-description" required minLength={1} maxLength={4000} rows={5} value={description} onChange={(event) => { setDescription(event.target.value); clearFieldError('description'); }} aria-invalid={Boolean(fieldErrors.description)} aria-describedby={fieldErrors.description ? 'listing-description-error' : undefined} className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            {fieldErrors.description && <span id="listing-description-error" role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.description}</span>}
          </label>

          <label className="block text-sm font-medium text-primary">
            Location
            <input id="listing-location" required minLength={2} maxLength={200} value={location} onChange={(event) => { setLocation(event.target.value); clearFieldError('location'); }} aria-invalid={Boolean(fieldErrors.location)} aria-describedby={fieldErrors.location ? 'listing-location-error' : undefined} placeholder="City or area" className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" />
            {fieldErrors.location && <span id="listing-location-error" role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.location}</span>}
          </label>

          {requiresContactForPrice(equipmentType) ? (
            <p className="rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
              Contact for price. Cost depends on the destination.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <label className="block text-sm font-medium text-primary">
                Price (GH₵)
                <input id="listing-price" required type="number" min="0.01" step="0.01" value={price} onChange={(event) => { setPrice(event.target.value); clearFieldError('price'); }} aria-invalid={Boolean(fieldErrors.price)} aria-describedby={fieldErrors.price ? 'listing-price-error' : undefined} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" />
                {fieldErrors.price && <span id="listing-price-error" role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.price}</span>}
              </label>
              <label className="block text-sm font-medium text-primary">
                Price unit
                <AppSelect
                  required
                  value={priceUnit}
                  onValueChange={(value) => { setPriceUnit(value === 'hour' ? 'hour' : 'day'); clearFieldError('price_unit'); }}
                  triggerClassName="mt-2"
                  options={[
                    { value: 'hour', label: 'Per hour' },
                    { value: 'day', label: 'Per day' },
                  ]}
                />
                {fieldErrors.price_unit && <span role="alert" className="mt-1 block text-sm text-destructive">{fieldErrors.price_unit}</span>}
              </label>
            </div>
          )}

          <section className="space-y-4 border-t border-border pt-5" aria-labelledby="listing-photos-heading">
            <div>
              <h2 id="listing-photos-heading" className="text-lg font-semibold text-primary">Listing photos</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                JPG, PNG, or WebP, up to 5 MB each. Photos are resized and metadata is stripped on upload.
              </p>
            </div>
            {listingId ? (
              <>
                <p className="text-sm text-muted-foreground">
                  {photos.length} of {photoLimit ?? '…'} photos
                </p>
                {photoError && (
                  <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                    <p>{photoError}</p>
                    <button
                      type="button"
                      onClick={() => setPhotoError('')}
                      className="shrink-0 font-semibold underline underline-offset-4"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
                {photoNotice && <p role="status" className="text-sm text-success">{photoNotice}</p>}
                {photos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.map((photo, index) => (
                      <div key={photo.id} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border">
                        <Image
                          src={getListingPhotoUrl(photo.secure_url, 480, 360)}
                          alt={`${title || 'Equipment'} photo ${index + 1}`}
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="object-cover"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          aria-label={`Delete photo ${index + 1}`}
                          title={`Delete photo ${index + 1}`}
                          disabled={deletingPhotoId !== null || isUploadingPhotos || isSaving}
                          onClick={() => setPhotoToDelete(photo)}
                          className="absolute right-2 top-2 h-8 w-8"
                        >
                          {deletingPhotoId === photo.id
                            ? <LoaderCircle className="h-4 w-4 animate-spin" />
                            : <Trash2 className="h-4 w-4" />}
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                    No photos added yet.
                  </p>
                )}
                <label className="block text-sm font-medium text-primary">
                  Add photos
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={isUploadingPhotos || isSaving || photoLimit === null || photos.length >= photoLimit}
                    onChange={(event) => void handlePhotoSelection(event)}
                    className="mt-2 block w-full text-sm text-muted-foreground file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary"
                  />
                </label>
                {isUploadingPhotos && (
                  <p role="status" className="flex items-center text-sm text-muted-foreground">
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Uploading photos…
                  </p>
                )}
              </>
            ) : (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                Save the listing first to add photos.
              </p>
            )}
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button asChild type="button" variant="outline" className="h-11">
              <Link href="/dashboard/equipment">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={isSaving || isUploadingPhotos || deletingPhotoId !== null || equipmentTypes.length === 0}
              className="h-11 bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? 'Saving...' : listingId ? 'Save changes' : 'Create listing'}
            </Button>
          </div>
        </form>
      )}
      <AlertDialog
        open={photoToDelete !== null}
        onOpenChange={(open) => {
          if (!open && deletingPhotoId === null) setPhotoToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this photo?</AlertDialogTitle>
            <AlertDialogDescription>
              This photo will be permanently removed from {title || 'this listing'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingPhotoId !== null} className="w-full sm:w-auto">Keep photo</AlertDialogCancel>
            <AlertDialogAction
              disabled={deletingPhotoId !== null}
              onClick={(event) => {
                event.preventDefault();
                if (photoToDelete) void handlePhotoDelete(photoToDelete.id);
              }}
              className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
            >
              {deletingPhotoId ? 'Deleting...' : 'Delete photo'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
