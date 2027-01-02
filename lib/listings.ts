import type { Listing, ListingPhoto, PriceUnit, PublicListing } from '@/types';
import {
  getApiError,
  getConnectionError,
  redirectToLoginForExpiredSession,
  type ApiFieldErrors,
} from '@/lib/api-errors';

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
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors: ApiFieldErrors = {},
  ) {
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

export type PublicListingSort = 'newest' | 'price-low' | 'price-high';

export type PublicListingFilters = {
  search?: string;
  equipmentType?: string;
  location?: string;
  sortBy?: PublicListingSort;
};

export type PublicListingsPage = {
  items: PublicListing[];
  next_offset: number | null;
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
    throw new ListingApiError(getConnectionError(), 0);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as ApiErrorBody | null;
    const authenticated = Boolean(accessToken);
    if (response.status === 401 && authenticated) redirectToLoginForExpiredSession();
    const error = getApiError(response.status, body, 'The listing request failed.', { authenticated });
    throw new ListingApiError(error.message, response.status, error.fieldErrors);
  }

  return response.json() as Promise<T>;
}

export function getPublicListingsPage(
  filters: PublicListingFilters = {},
  offset = 0,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    limit: '20',
    offset: String(offset),
    sort_by: filters.sortBy ?? 'newest',
  });
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.equipmentType) params.set('equipment_type', filters.equipmentType);
  if (filters.location?.trim()) params.set('location', filters.location.trim());

  return requestJson<PublicListingsPage>(`${listingsPath}?${params.toString()}`, undefined, { signal })
    .then((page) => ({ ...page, items: page.items.filter(isListingLive) }));
}

export function getPublicListings(signal?: AbortSignal) {
  return getPublicListingsPage({}, 0, signal).then((page) => page.items);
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
