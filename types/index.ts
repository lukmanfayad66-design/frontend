export type PriceUnit = 'hour' | 'day';

export type ListingPhoto = {
  id: string;
  secure_url: string;
};

export type Listing = {
  id: string;
  title: string;
  category: string;
  equipment_type: string | null;
  description: string;
  location: string;
  price: string | null;
  price_unit: PriceUnit | null;
  daily_price: string | null;
  currency: string;
  is_active?: boolean;
  is_public?: boolean;
  owner_id?: string;
  review_status?: string | null;
  created_at: string;
  updated_at?: string;
  photos: ListingPhoto[];
};

export type PublicListing = Listing & {
  owner_phone: string;
  owner_whatsapp_number: string | null;
};

export type SearchResult = {
  query: string;
  location: string;
  category: string | 'All';
};
