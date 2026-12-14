import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../../lib/types';
import { formatPrice } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { Rating } from './Rating';
import { SmartImage } from './SmartImage';

const badgeStyles: Record<string, string> = {
  new: 'bg-noir-900 text-white',
  sale: 'bg-gold-400 text-noir-950',
  atelier: 'bg-white/95 text-gold-700 ring-1 ring-gold-400/40',
};

const badgeLabel: Record<string, string> = {
  new: 'NEW',
  sale: 'SALE',
  atelier: 'ATELIER EDITION',
};

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const wishlisted = useStore((s) => s.wishlist.includes(product.id));

  const [added, setAdded] = useState(false);

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) return;
    addToCart(product.id, {
      finish: product.finishes?.[0],
      storage: product.storage?.[0],
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-noir-200/70 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/40 hover:shadow-[0_24px_60px_-30px_rgba(18,18,18,0.35)]">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden">
        <div className="relative aspect-square w-full overflow-hidden bg-mist-100">
          <SmartImage
            src={product.image}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {product.badge && (
            <span
              className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${badgeStyles[product.badge]}`}
            >
              {badgeLabel[product.badge]}
            </span>
          )}

          {!product.inStock && (
            <span className="absolute left-3 bottom-3 rounded-full bg-noir-900/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
              Sold out
            </span>
          )}
        </div>
      </Link>

      <button
        type="button"
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id);
        }}
        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${
          wishlisted
            ? 'bg-gold-400 text-noir-950'
            : 'bg-white/90 text-noir-600 hover:bg-gold-400 hover:text-noir-950'
        }`}
      >
        <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-noir-400">
          {product.brand}
        </p>
        <Link to={`/products/${product.id}`} className="mt-1">
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-noir-900 transition group-hover:text-gold-700">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2">
          <Rating value={product.rating} reviews={product.reviews} />
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-noir-900">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-noir-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onAdd}
            disabled={!product.inStock}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
              !product.inStock
                ? 'cursor-not-allowed bg-mist-200 text-noir-400'
                : added
                  ? 'bg-noir-900 text-gold-300'
                  : 'bg-gold-400 text-noir-950 hover:bg-gold-500'
            }`}
          >
            {added ? (
              <>
                <Check size={14} /> Added
              </>
            ) : (
              <>
                <ShoppingBag size={14} />
                {product.inStock ? 'Add' : 'Sold'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
