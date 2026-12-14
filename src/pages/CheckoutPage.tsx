import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { cartDetails, cartSubtotal, useStore } from '../store/useStore';
import { formatPrice } from '../lib/format';
import { buildOrder } from '../lib/orders';
import { SmartImage } from '../components/ui/SmartImage';

const deliveryOptions = [
  { id: 'standard', label: 'Standard Delivery', note: '3–5 business days', price: 0 },
  { id: 'express', label: 'Express Delivery', note: '1–2 business days', price: 18 },
  { id: 'whiteglove', label: 'White-Glove Delivery', note: 'Hand-delivered & set up', price: 45 },
];

const paymentOptions = [
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'applepay', label: 'Apple Pay' },
  { id: 'paypal', label: 'PayPal' },
];

const StepBadge = ({ n }: { n: number }) => (
  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 text-sm font-bold text-noir-950">
    {n}
  </span>
);

const inputClass =
  'w-full rounded-xl border border-noir-200 bg-white px-3.5 py-2.5 text-sm text-noir-900 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-200';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const clearCart = useStore((s) => s.clearCart);
  const user = useStore((s) => s.user);

  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('card');

  const lines = cartDetails(cart);
  const subtotal = cartSubtotal(cart);

  const baseShipping = subtotal === 0 || subtotal >= 500 ? 0 : 25;
  const selectedDelivery = deliveryOptions.find((d) => d.id === delivery)!;
  const shipping =
    delivery === 'standard' ? baseShipping : selectedDelivery.price;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const placeOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return;
    const order = buildOrder(cart, { subtotal, shipping, tax, total });
    clearCart();
    navigate(`/orders/${order.id}`);
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <h1 className="text-2xl font-extrabold text-noir-950">Your cart is empty</h1>
        <p className="text-noir-600">Add a few instruments before checking out.</p>
        <Link
          to="/products"
          className="rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-noir-950 hover:bg-gold-500"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
          Secure Checkout
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-noir-950">Checkout</h1>
      </div>

      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          {/* Step 1 */}
          <section className="rounded-2xl border border-noir-200/70 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <StepBadge n={1} />
              <h2 className="text-lg font-extrabold text-noir-950">
                Contact &amp; Shipping Address
              </h2>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <input required defaultValue={user?.name} placeholder="Full name" className={inputClass} />
              <input required type="email" defaultValue={user?.email} placeholder="Email address" className={inputClass} />
              <input required placeholder="Phone number" className={`${inputClass} sm:col-span-2`} />
              <input required placeholder="Address line 1" className={`${inputClass} sm:col-span-2`} />
              <input placeholder="Address line 2 (optional)" className={`${inputClass} sm:col-span-2`} />
              <input required placeholder="City" className={inputClass} />
              <input required placeholder="State / Region" className={inputClass} />
              <input required placeholder="Postal code" className={inputClass} />
              <select required defaultValue="" className={inputClass}>
                <option value="" disabled>
                  Country
                </option>
                <option>United States</option>
                <option>United Kingdom</option>
                <option>Nigeria</option>
                <option>Canada</option>
                <option>Germany</option>
                <option>France</option>
                <option>Other</option>
              </select>
            </div>
          </section>

          {/* Step 2 */}
          <section className="rounded-2xl border border-noir-200/70 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <StepBadge n={2} />
              <h2 className="text-lg font-extrabold text-noir-950">Delivery Method</h2>
            </div>
            <div className="mt-5 space-y-3">
              {deliveryOptions.map((d) => {
                const price = d.id === 'standard' ? baseShipping : d.price;
                return (
                  <label
                    key={d.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
                      delivery === d.id
                        ? 'border-gold-400 bg-gold-50'
                        : 'border-noir-200 hover:border-noir-300'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="delivery"
                        checked={delivery === d.id}
                        onChange={() => setDelivery(d.id)}
                        className="h-4 w-4 accent-gold-500"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-noir-900">
                          {d.label}
                        </span>
                        <span className="block text-xs text-noir-500">{d.note}</span>
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-noir-900">
                      {price === 0 ? 'Free' : formatPrice(price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Step 3 */}
          <section className="rounded-2xl border border-noir-200/70 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <StepBadge n={3} />
              <h2 className="text-lg font-extrabold text-noir-950">Payment Method</h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {paymentOptions.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPayment(p.id)}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-semibold transition ${
                    payment === p.id
                      ? 'border-gold-400 bg-gold-50 text-gold-700'
                      : 'border-noir-200 text-noir-700 hover:border-noir-300'
                  }`}
                >
                  <CreditCard size={20} />
                  {p.label}
                </button>
              ))}
            </div>

            {payment === 'card' && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <input required placeholder="Card number" className={`${inputClass} sm:col-span-2`} />
                <input required placeholder="Name on card" className={`${inputClass} sm:col-span-2`} />
                <input required placeholder="MM / YY" className={inputClass} />
                <input required placeholder="CVC" className={inputClass} />
              </div>
            )}
            <p className="mt-4 flex items-center gap-1.5 text-xs text-noir-500">
              <Lock size={13} className="text-gold-600" /> Payments are encrypted and secure.
            </p>
          </section>
        </div>

        {/* Summary */}
        <aside>
          <div className="sticky top-24 rounded-2xl border border-noir-200/70 bg-mist-100 p-6">
            <h2 className="text-lg font-extrabold text-noir-950">Order Summary</h2>

            <ul className="mt-4 space-y-3">
              {lines.map(({ line, product }) => (
                <li
                  key={`${line.productId}-${line.finish}-${line.storage}`}
                  className="flex items-center gap-3"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                    <SmartImage
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-noir-900 px-1 text-[10px] font-bold text-white">
                      {line.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-noir-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-noir-500">
                      {line.finish ?? product.brand}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-noir-900">
                    {formatPrice(product.price * line.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-3 border-t border-noir-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-noir-500">Subtotal</dt>
                <dd className="font-semibold text-noir-900">{formatPrice(subtotal)}</dd>
              </div>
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
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 py-3.5 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
            >
              <ShieldCheck size={16} /> Place Order
            </button>
            <p className="mt-3 text-center text-xs text-noir-400">
              By placing your order you agree to our Terms &amp; Privacy Policy.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
