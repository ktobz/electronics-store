export type CategorySlug =
  | 'laptops'
  | 'smartphones'
  | 'audio'
  | 'wearables'
  | 'cameras'
  | 'gaming';

export type BadgeType = 'new' | 'sale' | 'atelier';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  images?: string[];
  description: string;
  overview?: string;
  specs?: { label: string; value: string }[];
  finishes?: string[];
  storage?: string[];
  badge?: BadgeType;
  inStock: boolean;
  featured?: boolean;
}

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  image: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatar: string;
}

export interface JournalPost {
  id: string;
  title: string;
  excerpt: string;
  category: 'Design' | 'Engineering' | 'Acoustics' | 'Photography';
  readTime: string;
  date: string;
  image: string;
  author: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
  finish?: string;
  storage?: string;
}

export interface Address {
  label: string;
  line1: string;
  line2?: string;
  city: string;
  region: string;
  postal: string;
  country: string;
}

export interface OrderLine {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  status: 'confirmed' | 'quality-check' | 'dispatched' | 'delivered';
  estimate: string;
  carrier: string;
  tracking: string;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}
