export type PropertyStatus = 'available' | 'sold_out';

export type PropertyCategory =
  | 'Villa & Bungalow'
  | 'Residential'
  | 'Commercial'
  | 'Plots & Enclave'
  | 'Penthouse';

export interface PropertySpecs {
  beds?: string;
  floors?: string;
  facing?: string;
  sanction?: string;
}

export interface PropertyItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: PropertyCategory;
  status: PropertyStatus;
  price: string;
  location: string;
  area: string;
  specs: PropertySpecs;
  description: string;
  highlights: string[];
  images: string[];
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StorageStatus {
  mode: 'redis+blob' | 'redis-only' | 'blob-only' | 'local' | 'unconfigured';
  persistent: boolean;
  usingDefaultPassword: boolean;
}
