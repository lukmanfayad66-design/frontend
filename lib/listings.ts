import type { Listing, ListingPhoto, PriceUnit, PublicListing } from '@/types';

export type ListingPayload = {
  title: string;
  equipment_type: string;
  other_equipment_type?: string;
  description: string;
  location: string;
  price: string | null;
  price_unit: PriceUnit | null;
};

export const CONTACT_FOR_PRICE_EQUIPMENT_TYPES = new Set([
  'Tipper truck',
  'Flatbed truck',
  'Low bed trailer',
  'Water tanker',
  'Concrete mixer truck',
]);

export function requiresContactForPrice(equipmentType: string | null | undefined) {
  return equipmentType !== null
    && equipmentType !== undefined
    && CONTACT_FOR_PRICE_EQUIPMENT_TYPES.has(equipmentType);
}

type ApiErrorBody = {
  detail?: unknown;
};

export class ListingApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ListingApiError';
  }
}

const listingsPath = '/api/v1/listings';

export function getEquipmentTypes(signal?: AbortSignal) {
  return requestJson<string[]>(`${listingsPath}/equipment-types`, undefined, { signal });
}

export function resolveListingEquipmentType(
  listing: Pick<Listing, 'equipment_type' | 'category'>,
  equipmentTypes: string[],
) {
  if (listing.equipment_type && equipmentTypes.includes(listing.equipment_type)) {
    return listing.equipment_type;
  }
  return equipmentTypes.includes(listing.category) ? listing.category : 'Other';
}

export type ListingReportReason = 'incorrect_information' | 'unsafe' | 'inappropriate' | 'other';

export type OwnerListingPhotos = {
  photos: ListingPhoto[];
  max_photos: number;
};

async function requestJson<T>(path: string, accessToken?: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
    response = await fetch(path, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        ...(init.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ListingApiError('Could not reach the listing service. Check that the backend is running.', 0);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as ApiErrorBody | null;
    const detail = body?.detail;
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((item) => {
            if (!item || typeof item !== 'object') return '';
            const entry = item as Record<string, unknown>;
            return typeof entry.message === 'string' ? entry.message : '';
          }).filter(Boolean).join(' ')
        : 'The listing request failed.';
    throw new ListingApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

export function getPublicListings(signal?: AbortSignal) {
  return requestJson<PublicListing[]>(listingsPath, undefined, { signal })
    .then((listings) => listings.filter(isListingLive));
}

export function getPublicListing(id: string, signal?: AbortSignal) {
  return requestJson<PublicListing>(`${listingsPath}/${encodeURIComponent(id)}`, undefined, { signal })
    .then((listing) => {
      if (!isListingLive(listing)) {
        throw new ListingApiError('This listing is not available.', 404);
      }
      return listing;
    });
}

export function reportListing(
  id: string,
  payload: { reason: ListingReportReason; details: string },
) {
  return requestJson<{ message: string }>(
    `${listingsPath}/${encodeURIComponent(id)}/reports`,
    undefined,
    { method: 'POST', body: JSON.stringify(payload) },
  );
}

export function getOwnerListings(accessToken: string, signal?: AbortSignal) {
  return requestJson<Listing[]>(`${listingsPath}/mine`, accessToken, { signal });
}

export function getOwnerListing(accessToken: string, id: string, signal?: AbortSignal) {
  return requestJson<Listing>(
    `${listingsPath}/mine/${encodeURIComponent(id)}`,
    accessToken,
    { signal },
  );
}

export function getOwnerListingPhotos(accessToken: string, id: string, signal?: AbortSignal) {
  return requestJson<OwnerListingPhotos>(
    `${listingsPath}/mine/${encodeURIComponent(id)}/photos`,
    accessToken,
    { signal },
  );
}

export function uploadOwnerListingPhoto(accessToken: string, id: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson<OwnerListingPhotos>(
    `${listingsPath}/${encodeURIComponent(id)}/photos`,
    accessToken,
    { method: 'POST', body: formData },
  );
}

export function deleteOwnerListingPhoto(accessToken: string, id: string, photoId: string) {
  return requestJson<OwnerListingPhotos>(
    `${listingsPath}/${encodeURIComponent(id)}/photos/${encodeURIComponent(photoId)}`,
    accessToken,
    { method: 'DELETE' },
  );
}

export function createListing(accessToken: string, payload: ListingPayload) {
  return requestJson<Listing>(listingsPath, accessToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateListing(accessToken: string, id: string, payload: ListingPayload) {
  return requestJson<Listing>(`${listingsPath}/${encodeURIComponent(id)}`, accessToken, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function setListingActive(accessToken: string, listing: Listing, active: boolean) {
  const action = active ? 'activate' : 'deactivate';
  return requestJson<Listing>(
    `${listingsPath}/${encodeURIComponent(listing.id)}/${action}`,
    accessToken,
    { method: 'POST' },
  );
}

export function getListingPhotoUrl(secureUrl: string, width: number, height: number) {
  const uploadSegment = '/image/upload/';
  const segmentIndex = secureUrl.indexOf(uploadSegment);
  if (segmentIndex < 0) return secureUrl;

  const insertionIndex = segmentIndex + uploadSegment.length;
  const transformation = `c_limit,w_${width},h_${height},f_auto,q_auto/`;
  return `${secureUrl.slice(0, insertionIndex)}${transformation}${secureUrl.slice(insertionIndex)}`;
}

export function isListingLive(listing: Listing) {
  if (listing.is_active === false) return false;
  if (listing.is_public === false) return false;
  const reviewStatus = listing.review_status?.toLowerCase();
  return !reviewStatus || reviewStatus === 'approved';
}

export function formatListingPrice(
  listing: Pick<Listing, 'equipment_type' | 'category' | 'price' | 'price_unit' | 'currency'>,
) {
  if (
    requiresContactForPrice(listing.equipment_type ?? listing.category)
    || listing.price === null
    || listing.price_unit === null
  ) {
    return 'Contact for price';
  }

  const amount = Number(listing.price).toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${listing.currency === 'GHS' ? 'GH₵' : `${listing.currency} `}${amount}/${listing.price_unit}`;
}
