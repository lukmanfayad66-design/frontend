export type PriceUnit = 'hour' | 'day';

export type EquipmentCategory =
  | 'Excavators'
  | 'Dump Trucks'
  | 'Bulldozers'
  | 'Wheel Loaders'
  | 'Cranes'
  | 'Forklifts'
  | 'Skid Steers'
  | 'Telehandlers'
  | 'Concrete Mixers'
  | 'Logistics Trucks'
  | 'Other';

export type Listing = {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  price: string;
  price_unit: PriceUnit;
  daily_price: string | null;
  currency: string;
  is_active?: boolean;
  owner_id?: string;
  review_status?: string | null;
  created_at: string;
  updated_at?: string;
};

export type SearchResult = {
  query: string;
  location: string;
  category: string | 'All';
};
