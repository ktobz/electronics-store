import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X } from 'lucide-react';
import { categories, products } from '../lib/products';
import type { CategorySlug } from '../lib/types';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ui/ProductCard';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export default function SearchPage() {
  const navigate = useNavigate();
  const recentSearches = useStore((s) => s.recentSearches);
  const addRecentSearch = useStore((s) => s.addRecentSearch);
  const clearRecentSearches = useStore((s) => s.clearRecentSearches);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategorySlug | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('featured');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return `${p.name} ${p.brand} ${p.category} ${p.description}`
        .toLowerCase()
        .includes(q);
    });
    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      default:
        list = [...list].sort(
          (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false),
        );
    }
    return list;
  }, [query, category, sort]);

  const commit = (term: string) => {
    setQuery(term);
    if (term.trim()) addRecentSearch(term.trim());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
          Search the Atelier
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-noir-950 sm:text-4xl">
          Find your instrument
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            commit(query);
          }}
          className="mt-6 flex items-center gap-2 rounded-full border border-noir-200 bg-white px-4 py-2 focus-within:border-gold-400 focus-within:ring-2 focus-within:ring-gold-200"
        >
          <SearchIcon size={18} className="text-noir-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search laptops, headphones, cameras…"
            className="flex-1 bg-transparent py-2 text-sm text-noir-900 outline-none placeholder:text-noir-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="rounded-full p-1 text-noir-400 hover:bg-mist-100 hover:text-noir-700"
            >
              <X size={16} />
            </button>
          )}
          <button
            type="submit"
            className="rounded-full bg-gold-400 px-5 py-2 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
          >
            Search
          </button>
        </form>
      </div>

      {/* Recent searches */}
      {recentSearches.length > 0 && (
        <div className="mx-auto mt-6 max-w-2xl">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-noir-500">
              Recent searches
            </p>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-xs font-semibold text-noir-500 underline underline-offset-2 hover:text-noir-900"
            >
              Clear
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => commit(term)}
                className="rounded-full bg-mist-100 px-3.5 py-1.5 text-sm font-medium text-noir-700 transition hover:bg-gold-50 hover:text-gold-700"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Department pills + sort */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              category === 'all'
                ? 'bg-noir-900 text-white'
                : 'border border-noir-200 text-noir-700 hover:border-noir-300'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                category === c.slug
                  ? 'bg-noir-900 text-white'
                  : 'border border-noir-200 text-noir-700 hover:border-noir-300'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-full border border-noir-200 bg-white px-4 py-2 text-sm font-medium text-noir-900 outline-none focus:border-gold-400"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <p className="mt-6 text-sm text-noir-500">
        {results.length} {results.length === 1 ? 'result' : 'results'}
        {query.trim() && ` for “${query.trim()}”`}
      </p>

      {results.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-noir-200 py-20 text-center">
          <p className="text-lg font-bold text-noir-900">Nothing found</p>
          <p className="mt-1 text-sm text-noir-500">
            Try a different term, or explore the full collection.
          </p>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="mt-5 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-noir-950 hover:bg-gold-500"
          >
            Browse all products
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
