import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Gift, Heart, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react';
import { cartDetails, cartSubtotal, useStore } from '../store/useStore';
import { formatPrice } from '../lib/format';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { SmartImage } from '../components/ui/SmartImage';

const FREE_SHIPPING_THRESHOLD = 500;
const TAX_RATE = 0.08;

export default function CartPage() {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const updateQty = useStore((s) => s.updateQty);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);

  const [giftNote, setGiftNote] = useState(false);
  const [promo, setPromo] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  const lines = cartDetails(cart);
  const subtotal = cartSubtotal(cart);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 25;
  const discount = appliedPromo ? subtotal * 0.1 : 0;
  const tax = (subtotal - discount) * TAX_RATE;
  const total = subtotal - discount + shipping + tax;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const applyPromo = () => {
    if (promo.trim().toUpperCase() === 'LECMAN10') {
      setAppliedPromo('LECMAN10');
    } else {
      setAppliedPromo(null);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-mist-100 text-noir-400">
          <ShoppingBag size={32} />
        </div>
        <h1 className="text-2xl font-extrabold text-noir-950">Your cart is empty</h1>
        <p className="text-noir-600">
          Discover instruments crafted for people who care about the details.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
        >
          Explore the collection <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-noir-950">Shopping Cart</h1>
      <p className="mt-1 text-sm text-noir-500">
        {lines.length} {lines.length === 1 ? 'item' : 'items'} in your atelier bag
      </p>

      {/* Free shipping progress */}
      <div className="mt-6 rounded-2xl border border-gold-400/20 bg-gold-50 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-noir-700">
          <Truck size={16} className="text-gold-600" />
          {remaining > 0 ? (
            <>
              You’re <strong className="text-noir-900">{formatPrice(remaining)}</strong>{' '}
              away from complimentary shipping.
            </>
          ) : (
            <span className="font-semibold text-emerald-700">
              You’ve unlocked complimentary shipping.
            </span>
          )}
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-gold-200">
          <div
            className="h-full rounded-full bg-gold-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Lines */}
        <div>
          <div className="divide-y divide-noir-100 rounded-2xl border border-noir-200/70 bg-white">
            {lines.map(({ line, product }) => (
              <div key={`${line.productId}-${line.finish}-${line.storage}`} className="flex gap-4 p-4 sm:p-5">
                <Link
                  to={`/products/${product.id}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-mist-100"
                >
                  <SmartImage
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-noir-400">
                        {product.brand}
                      </p>
                      <Link
                        to={`/products/${product.id}`}
                        className="line-clamp-1 text-sm font-bold text-noir-900 hover:text-gold-700"
                      >
                        {product.name}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {line.finish && (
                          <span className="rounded-full bg-mist-100 px-2 py-0.5 text-[11px] font-medium text-noir-600">
                            {line.finish}
                          </span>
                        )}
                        {line.storage && (
                          <span className="rounded-full bg-mist-100 px-2 py-0.5 text-[11px] font-medium text-noir-600">
                            {line.storage}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-noir-900">
                      {formatPrice(product.price * line.quantity)}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <QuantityStepper
                      size="sm"
                      value={line.quantity}
                      onChange={(q) =>
                        updateQty(product.id, q, line.finish, line.storage)
                      }
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(product.id);
                          removeFromCart(product.id, line.finish, line.storage);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-noir-500 hover:text-gold-700"
                      >
                        <Heart size={13} /> Save for later
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id, line.finish, line.storage)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-noir-500 hover:text-red-500"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Gift note */}
          <div className="mt-4 rounded-2xl border border-noir-200/70 bg-white p-4">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-noir-800">
                <Gift size={16} className="text-gold-600" /> Add a gift note
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={giftNote}
                onClick={() => setGiftNote((v) => !v)}
                className={`relative h-6 w-11 rounded-full transition ${
                  giftNote ? 'bg-gold-500' : 'bg-noir-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    giftNote ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </label>
            {giftNote && (
              <textarea
                rows={3}
                placeholder="Write a short handwritten note…"
                className="mt-3 w-full rounded-xl border border-noir-200 p-3 text-sm outline-none focus:border-gold-400"
              />
            )}
          </div>

          <Link
            to="/products"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-noir-700 hover:text-gold-700"
          >
            ← Continue shopping
          </Link>
        </div>

        {/* Summary */}
        <aside>
          <div className="sticky top-24 rounded-2xl border border-noir-200/70 bg-mist-100 p-6">
            <h2 className="text-lg font-extrabold text-noir-950">Order Summary</h2>

            <div className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400" />
                <input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="Promo code"
                  className="w-full rounded-full border border-noir-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gold-400"
                />
              </div>
              <button
                type="button"
                onClick={applyPromo}
                className="rounded-full bg-noir-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-noir-800"
              >
                Apply
              </button>
            </div>
            <p className="mt-1.5 text-xs text-noir-400">
              Tip: try <span className="font-semibold text-gold-700">LECMAN10</span>
            </p>
            {appliedPromo && (
              <p className="mt-2 text-xs font-semibold text-emerald-600">
                Code {appliedPromo} applied — 10% off.
              </p>
            )}

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-noir-500">Subtotal</dt>
                <dd className="font-semibold text-noir-900">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <dt>Discount</dt>
                  <dd className="font-semibold">−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-noir-500">Shipping</dt>
                <dd className="font-semibold text-noir-900">
                  {shipping === 0 ? 'Free' : formatPrice(shipping)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-noir-500">Tax (8%)</dt>
                <dd className="font-semibold text-noir-900">{formatPrice(tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-noir-200 pt-3 text-base">
                <dt className="font-bold text-noir-900">Total</dt>
                <dd className="font-extrabold text-noir-900">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 py-3.5 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <p className="mt-3 text-center text-xs text-noir-400">
              Secure checkout · 30-day returns
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
