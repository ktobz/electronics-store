import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { getProduct, relatedProducts } from '../lib/products';
import { formatPrice } from '../lib/format';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ui/ProductCard';
import { Rating } from '../components/ui/Rating';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { SmartImage } from '../components/ui/SmartImage';

type Tab = 'specs' | 'overview' | 'reviews';

const galleryVariants = (url: string): string[] => {
  if (!url.includes('images.unsplash.com')) return [url];
  const base = url.split('?')[0];
  return [
    `${base}?auto=format&fit=crop&w=1000&q=80`,
    `${base}?auto=format&fit=crop&w=1000&h=1000&q=80&crop=left`,
    `${base}?auto=format&fit=crop&w=1000&h=1000&q=80&crop=right`,
  ];
};

const sampleReviews = [
  {
    name: 'Verified Buyer',
    date: '2 weeks ago',
    rating: 5,
    text: 'Exceeded expectations. Build quality is superb and delivery was faster than promised.',
  },
  {
    name: 'Atelier Member',
    date: '1 month ago',
    rating: 5,
    text: 'Beautifully packaged and genuinely premium. The concierge team was helpful throughout.',
  },
  {
    name: 'Verified Buyer',
    date: '1 month ago',
    rating: 4,
    text: 'Excellent product overall. Would have liked one more colour option, but no regrets.',
  },
];

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const product = id ? getProduct(id) : undefined;

  const addToCart = useStore((s) => s.addToCart);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);

  const [activeImage, setActiveImage] = useState(0);
  const [finish, setFinish] = useState(0);
  const [storage, setStorage] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>('specs');
  const [added, setAdded] = useState(false);

  const gallery = useMemo(
    () => (product ? galleryVariants(product.image) : []),
    [product],
  );
  const related = useMemo(() => (product ? relatedProducts(product, 4) : []), [product]);

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-extrabold text-noir-950">Product not found</h1>
        <p className="text-noir-600">We couldn’t find that instrument in the atelier.</p>
        <Link
          to="/products"
          className="rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-noir-950 hover:bg-gold-500"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const wished = wishlist.includes(product.id);
  const categoryName =
    product.category.charAt(0).toUpperCase() + product.category.slice(1);

  const onAdd = () => {
    addToCart(product.id, {
      finish: product.finishes?.[finish],
      storage: product.storage?.[storage],
      quantity: qty,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-noir-500">
        <Link to="/" className="hover:text-noir-900">
          Home
        </Link>
        <ChevronRight size={14} />
        <Link to={`/products?category=${product.category}`} className="hover:text-noir-900">
          {categoryName}
        </Link>
        <ChevronRight size={14} />
        <span className="text-noir-900">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="group relative overflow-hidden rounded-3xl border border-noir-200/70 bg-mist-100">
            {product.badge && (
              <span
                className={`absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                  product.badge === 'sale'
                    ? 'bg-gold-400 text-noir-950'
                    : product.badge === 'atelier'
                      ? 'bg-white/90 text-gold-700 ring-1 ring-gold-400/40'
                      : 'bg-noir-900 text-white'
                }`}
              >
                {product.badge === 'atelier'
                  ? 'Atelier Edition'
                  : product.badge.toUpperCase()}
              </span>
            )}
            <SmartImage
              src={gallery[activeImage]}
              alt={product.name}
              className="aspect-square w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>
          <div className="mt-4 flex gap-3">
            {gallery.map((g, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImage(i)}
                className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                  activeImage === i ? 'border-gold-400' : 'border-transparent'
                }`}
              >
                <SmartImage src={g} alt={`${product.name} view ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-noir-400">
            {product.brand}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-noir-950">{product.name}</h1>
          <div className="mt-3">
            <Rating value={product.rating} reviews={product.reviews} size={16} />
          </div>

          <div className="mt-5 flex items-end gap-3">
            <span className="text-3xl font-extrabold text-noir-950">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="mb-1 text-lg text-noir-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-noir-600">
            {product.description}
          </p>

          {/* Finish */}
          {product.finishes && product.finishes.length > 0 && (
            <div className="mt-7">
              <p className="mb-2.5 text-sm font-semibold text-noir-900">
                Finish: <span className="text-noir-600">{product.finishes[finish]}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.finishes.map((f, i) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFinish(i)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      finish === i
                        ? 'border-gold-400 bg-gold-50 text-gold-700'
                        : 'border-noir-200 text-noir-700 hover:border-noir-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Storage */}
          {product.storage && product.storage.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-sm font-semibold text-noir-900">
                Storage: <span className="text-noir-600">{product.storage[storage]}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.storage.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStorage(i)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      storage === i
                        ? 'border-gold-400 bg-gold-50 text-gold-700'
                        : 'border-noir-200 text-noir-700 hover:border-noir-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} max={10} />
            <button
              type="button"
              onClick={onAdd}
              disabled={!product.inStock}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                !product.inStock
                  ? 'cursor-not-allowed bg-mist-200 text-noir-400'
                  : added
                    ? 'bg-noir-900 text-gold-300'
                    : 'bg-gold-400 text-noir-950 hover:bg-gold-500'
              }`}
            >
              {added ? (
                <>
                  <Check size={16} /> Added to cart
                </>
              ) : product.inStock ? (
                'Add to Cart'
              ) : (
                'Sold out'
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Add to wishlist"
              className={`flex h-[50px] w-[50px] items-center justify-center rounded-full border transition ${
                wished
                  ? 'border-gold-400 bg-gold-50 text-gold-600'
                  : 'border-noir-200 text-noir-600 hover:border-gold-400 hover:text-gold-600'
              }`}
            >
              <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl bg-mist-100 p-4 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-xs font-medium text-noir-600">
              <Truck size={16} className="text-gold-600" /> Free delivery
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-noir-600">
              <RotateCcw size={16} className="text-gold-600" /> 30-day returns
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-noir-600">
              <ShieldCheck size={16} className="text-gold-600" /> 2-year warranty
            </div>
          </div>

          {product.inStock ? (
            <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-emerald-600">
              <Check size={15} /> In stock — ships within 24 hours
            </p>
          ) : (
            <p className="mt-4 text-sm font-medium text-noir-500">
              Currently sold out — join the waitlist below.
            </p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-16">
        <div className="flex gap-1 border-b border-noir-200">
          {[
            { key: 'specs', label: 'Specifications' },
            { key: 'overview', label: 'Overview' },
            { key: 'reviews', label: `Verified Reviews (${product.reviews.toLocaleString()})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as Tab)}
              className={`relative px-4 py-3 text-sm font-semibold transition ${
                tab === t.key ? 'text-noir-900' : 'text-noir-500 hover:text-noir-800'
              }`}
            >
              {t.label}
              {tab === t.key && (
                <span className="absolute inset-x-0 -bottom-px h-0.5 bg-gold-500" />
              )}
            </button>
          ))}
        </div>

        <div className="py-8">
          {tab === 'specs' && (
            <div className="grid gap-x-12 gap-y-1 sm:grid-cols-2 lg:max-w-3xl">
              {product.specs?.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center justify-between border-b border-noir-100 py-3 text-sm"
                >
                  <span className="text-noir-500">{s.label}</span>
                  <span className="font-semibold text-noir-900">{s.value}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'overview' && (
            <p className="max-w-3xl text-[15px] leading-relaxed text-noir-600">
              {product.overview ?? product.description}
            </p>
          )}

          {tab === 'reviews' && (
            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-4 rounded-2xl bg-mist-100 p-5">
                <span className="text-4xl font-extrabold text-noir-950">
                  {product.rating.toFixed(1)}
                </span>
                <div>
                  <Rating value={product.rating} showValue={false} size={16} />
                  <p className="mt-1 text-sm text-noir-500">
                    Based on {product.reviews.toLocaleString()} verified reviews
                  </p>
                </div>
              </div>
              {sampleReviews.map((r, i) => (
                <div key={i} className="rounded-2xl border border-noir-200/70 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-noir-900">{r.name}</p>
                    <span className="text-xs text-noir-400">{r.date}</span>
                  </div>
                  <div className="mt-1.5">
                    <Rating value={r.rating} showValue={false} size={13} />
                  </div>
                  <p className="mt-2 text-sm text-noir-600">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      <div className="mt-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-noir-950">Related Instruments</h2>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-noir-900 hover:text-gold-700"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
