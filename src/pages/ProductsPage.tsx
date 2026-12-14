import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { categories, products as initialProducts } from '../lib/products';
import { fetchProducts } from '../lib/api';
import { ProductCard } from '../components/ui/ProductCard';
import { formatPrice } from '../lib/format';

const PAGE_SIZE = 12;
const PRICE_MIN = 100;
const PRICE_MAX = 4500;

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
  { key: 'rating', label: 'Top Rated' },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [catalog, setCatalog] = useState(initialProducts);
  useEffect(() => {
    let alive = true;
    fetchProducts().then((list) => {
      if (alive) setCatalog(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  const allBrands = useMemo(
    () => Array.from(new Set(catalog.map((p) => p.brand))).sort(),
    [catalog],
  );

  const [search, setSearch] = useState('');
  const selectedCats = useMemo(
    () => new Set(searchParams.getAll('category')),
    [searchParams],
  );
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [price, setPrice] = useState<[number, number]>([PRICE_MIN, PRICE_MAX]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('featured');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const setCats = (next: Set<string>) => {
    const params = new URLSearchParams(searchParams);
    params.delete('category');
    next.forEach((c) => params.append('category', c));
    setSearchParams(params, { replace: true });
    setPage(1);
  };

  const toggle = (set: Set<string>, value: string): Set<string> => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  };

  const filtered = useMemo(() => {
    let list = catalog.filter((p) => {
      if (selectedCats.size > 0 && !selectedCats.has(p.category)) return false;
      if (selectedBrands.size > 0 && !selectedBrands.has(p.brand)) return false;
      if (inStockOnly && !p.inStock) return false;
      if (p.price < price[0] || p.price > price[1]) return false;
      if (
        search.trim() &&
        !`${p.name} ${p.brand} ${p.category}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
        return false;
      return true;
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
  }, [selectedCats, selectedBrands, inStockOnly, price, search, sort, catalog]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeChips: { label: string; clear: () => void }[] = [
    ...Array.from(selectedCats).map((c) => ({
      label: categories.find((x) => x.slug === c)?.name ?? c,
      clear: () => setCats(toggle(selectedCats, c)),
    })),
    ...Array.from(selectedBrands).map((b) => ({
      label: b,
      clear: () => setSelectedBrands((s) => toggle(s, b)),
    })),
    ...(inStockOnly
      ? [{ label: 'In stock', clear: () => setInStockOnly(false) }]
      : []),
    ...(search.trim()
      ? [{ label: `“${search}”`, clear: () => setSearch('') }]
      : []),
    ...(price[0] !== PRICE_MIN || price[1] !== PRICE_MAX
      ? [
          {
            label: `${formatPrice(price[0])} – ${formatPrice(price[1])}`,
            clear: () => setPrice([PRICE_MIN, PRICE_MAX]),
          },
        ]
      : []),
  ];

  const clearAll = () => {
    setSelectedBrands(new Set());
    setInStockOnly(false);
    setSearch('');
    setPrice([PRICE_MIN, PRICE_MAX]);
    setSearchParams({});
  };

  const FilterContent = (
    <div className="space-y-7">
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-noir-500">
          Search
        </label>
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Find a product…"
          className="w-full rounded-xl border border-noir-200 bg-white px-3.5 py-2.5 text-sm text-noir-900 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200"
        />
      </div>

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-noir-500">
          Categories
        </h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label
              key={cat.slug}
              className="flex cursor-pointer items-center justify-between text-sm text-noir-700"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedCats.has(cat.slug)}
                  onChange={() => setCats(toggle(selectedCats, cat.slug))}
                  className="h-4 w-4 rounded border-noir-300 text-gold-500 accent-gold-500"
                />
                {cat.name}
              </span>
              <span className="text-xs text-noir-400">
                {catalog.filter((p) => p.category === cat.slug).length}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-[0.18em] text-noir-500">
          <span>Price Range</span>
          <span className="text-noir-700 normal-case tracking-normal">
            {formatPrice(price[0])} – {formatPrice(price[1])}
          </span>
        </h3>
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={50}
          value={price[0]}
          onChange={(e) => {
            const v = Math.min(Number(e.target.value), price[1] - 50);
            setPrice([v, price[1]]);
            setPage(1);
          }}
          className="w-full accent-gold-500"
        />
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={50}
          value={price[1]}
          onChange={(e) => {
            const v = Math.max(Number(e.target.value), price[0] + 50);
            setPrice([price[0], v]);
            setPage(1);
          }}
          className="w-full accent-gold-500"
        />
      </div>

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-noir-500">
          Availability
        </h3>
        <label className="flex cursor-pointer items-center justify-between text-sm text-noir-700">
          <span>In stock only</span>
          <button
            type="button"
            role="switch"
            aria-checked={inStockOnly}
            onClick={() => {
              setInStockOnly((v) => !v);
              setPage(1);
            }}
            className={`relative h-6 w-11 rounded-full transition ${
              inStockOnly ? 'bg-gold-500' : 'bg-noir-200'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                inStockOnly ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </label>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-noir-500">
          Brand
        </h3>
        <div className="space-y-2">
          {allBrands.map((brand) => (
            <label
              key={brand}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-noir-700"
            >
              <input
                type="checkbox"
                checked={selectedBrands.has(brand)}
                onChange={() => {
                  setSelectedBrands((s) => toggle(s, brand));
                  setPage(1);
                }}
                className="h-4 w-4 rounded border-noir-300 text-gold-500 accent-gold-500"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={clearAll}
        className="w-full rounded-xl border border-noir-200 py-2.5 text-sm font-semibold text-noir-700 transition hover:bg-white"
      >
        Reset filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
          The Collection
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-noir-950 sm:text-4xl">
          All Instruments
        </h1>
        <p className="mt-2 text-[15px] text-noir-600">
          {filtered.length} products across the atelier
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar — desktop */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-gold-400/15 bg-mist-100 p-5">
            <div className="mb-5 flex items-center gap-2 text-noir-900">
              <SlidersHorizontal size={16} />
              <h2 className="text-sm font-bold uppercase tracking-[0.15em]">Filters</h2>
            </div>
            {FilterContent}
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className="inline-flex items-center gap-2 rounded-full border border-noir-200 px-4 py-2 text-sm font-semibold text-noir-700 lg:hidden"
            >
              <Filter size={16} /> Filters
            </button>

            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-noir-500 sm:inline">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-full border border-noir-200 bg-white px-4 py-2 text-sm font-medium text-noir-900 outline-none focus:border-gold-400"
              >
                {sortOptions.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeChips.map((chip, i) => (
                <button
                  key={`${chip.label}-${i}`}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-3 py-1.5 text-xs font-semibold text-gold-700 ring-1 ring-gold-400/30"
                >
                  {chip.label}
                  <X size={12} />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-noir-500 underline underline-offset-2 hover:text-noir-900"
              >
                Clear all
              </button>
            </div>
          )}

          {paged.length === 0 ? (
            <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-dashed border-noir-200 py-20 text-center">
              <p className="text-lg font-bold text-noir-900">No products found</p>
              <p className="mt-1 text-sm text-noir-500">
                Try adjusting your filters or search terms.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-noir-950 hover:bg-gold-500"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
                {paged.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {pageCount > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((n) => Math.max(1, n - 1))}
                    disabled={safePage === 1}
                    className="rounded-full border border-noir-200 px-4 py-2 text-sm font-semibold text-noir-700 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPage(i + 1)}
                      className={`h-9 w-9 rounded-full text-sm font-semibold transition ${
                        safePage === i + 1
                          ? 'bg-gold-400 text-noir-950'
                          : 'border border-noir-200 text-noir-700 hover:bg-mist-100'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPage((n) => Math.min(pageCount, n + 1))}
                    disabled={safePage === pageCount}
                    className="rounded-full border border-noir-200 px-4 py-2 text-sm font-semibold text-noir-700 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-noir-950/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setShowFilters(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-mist-100 p-6 animate-fade-up">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-bold uppercase tracking-[0.15em] text-noir-900">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="rounded-full p-2 text-noir-600 hover:bg-white"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>
            {FilterContent}
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="mt-6 w-full rounded-full bg-gold-400 py-3 text-sm font-bold text-noir-950"
            >
              Show {filtered.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
