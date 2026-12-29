import type { Listing, PriceUnit, PublicListing } from '@/types';

export type ListingPayload = {
  title: string;
  category: string;
  description: string;
  location: string;
  price: string;
  price_unit: PriceUnit;
};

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

export type ListingReportReason = 'incorrect_information' | 'unsafe' | 'inappropriate' | 'other';

async function requestJson<T>(path: string, accessToken?: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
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

export function isListingLive(listing: Listing) {
  if (listing.is_active === false) return false;
  if (listing.is_public === false) return false;
  const reviewStatus = listing.review_status?.toLowerCase();
  return !reviewStatus || reviewStatus === 'approved';
}

export function formatListingPrice(listing: Pick<Listing, 'price' | 'price_unit' | 'currency'>) {
  const amount = Number(listing.price).toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${listing.currency === 'GHS' ? 'GH₵' : `${listing.currency} `}${amount}/${listing.price_unit}`;
}
