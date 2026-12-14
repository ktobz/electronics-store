import type { Product } from './types';
import { products as localProducts } from './products';

/**
 * Fetches the catalog from the deployed API (`/api/products`).
 * Falls back to the bundled catalog if the API is unreachable, returns HTML,
 * or returns an unexpected shape — so product cards always render, on Netlify
 * or anywhere else.
 */
export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch('/api/products', {
      headers: { Accept: 'application/json' },
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return localProducts;
    }
    const data = await res.json();
    const list: unknown = Array.isArray(data) ? data : data?.products;
    if (!Array.isArray(list) || list.length === 0) return localProducts;

    // Confirm the payload matches the curated shape (guards against a
    // different/legacy backend returning unrelated products). The curated
    // catalog always carries `specs`/`overview`; the legacy Express mock does not.
    const first = list[0] as Partial<Product>;
    if (
      !first ||
      typeof first.name !== 'string' ||
      typeof first.price !== 'number' ||
      (!first.specs && !first.overview)
    ) {
      return localProducts;
    }
    return list as Product[];
  } catch {
    return localProducts;
  }
}

export async function fetchProduct(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) return null;
    return (await res.json()) as Product;
  } catch {
    return null;
  }
}
