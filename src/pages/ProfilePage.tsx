import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Chrome,
  CreditCard,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Truck,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { products } from '../lib/products';
import { demoOrder } from '../lib/orders';
import { formatDate, formatPrice } from '../lib/format';
import { ProductCard } from '../components/ui/ProductCard';
import { SmartImage } from '../components/ui/SmartImage';

const menu = [
  { label: 'My Orders', icon: Package },
  { label: 'Saved Addresses', icon: MapPin },
  { label: 'Payment Methods', icon: CreditCard },
  { label: 'Wishlist', icon: Heart },
  { label: 'Notifications', icon: Bell },
  { label: 'Help & Support', icon: HelpCircle },
];

export default function ProfilePage() {
  const user = useStore((s) => s.user);
  const wishlist = useStore((s) => s.wishlist);
  const signOut = useStore((s) => s.signOut);
  const [searchParams] = useSearchParams();
  const authError = searchParams.get('error');

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const order = demoOrder();

  const stats = [
    { label: 'Orders', value: '3', icon: Package },
    { label: 'Wishlist', value: String(wishlist.length), icon: Heart },
    { label: 'Addresses', value: '2', icon: MapPin },
  ];

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mist-100 text-noir-400">
          <UserIcon size={28} />
        </div>
        <h1 className="text-2xl font-extrabold text-noir-950">You’re signed out</h1>
        <p className="text-noir-600">
          Sign in with Google to view your account, orders and wishlist.
        </p>
        {authError && (
          <p className="w-full rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {authError}
          </p>
        )}
        <a
          href="/api/auth/google"
          className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-noir-950 hover:bg-gold-500"
        >
          <Chrome size={16} /> Continue with Google
        </a>
        <Link to="/" className="text-sm font-semibold text-noir-600 hover:text-noir-900">
          Back home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside>
          <div className="sticky top-24 rounded-2xl border border-gold-400/15 bg-mist-100 p-4">
            <nav className="space-y-1">
              {menu.map((m, i) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.label}
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      i === 0
                        ? 'bg-white text-noir-900 shadow-sm'
                        : 'text-noir-600 hover:bg-white'
                    }`}
                  >
                    <Icon size={16} className="text-gold-600" />
                    {m.label}
                    <ChevronRight size={14} className="ml-auto text-noir-300" />
                  </button>
                );
              })}
            </nav>
            <div className="mt-3 space-y-2 border-t border-noir-200 pt-3">
              <a
                href="/api/auth/google"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-noir-200 bg-white px-3 py-2.5 text-sm font-semibold text-noir-800 transition hover:border-gold-400"
              >
                <Chrome size={16} className="text-gold-600" /> Continue with Google
              </a>
              <button
                type="button"
                onClick={signOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-white"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="space-y-6">
          {authError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {authError}
            </div>
          )}
          {/* Member header */}
          <section className="overflow-hidden rounded-2xl border border-noir-200/70 bg-white">
            <div className="h-24 bg-gradient-to-r from-noir-900 via-noir-800 to-noir-900" />
            <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="-mt-10 flex items-end gap-4">
                <SmartImage
                  src={user.avatar}
                  alt={user.name}
                  className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-md"
                />
                <div className="pb-1">
                  <h1 className="text-xl font-extrabold text-noir-950">{user.name}</h1>
                  <p className="text-sm text-noir-500">{user.email}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-gold-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gold-700 ring-1 ring-gold-400/30 sm:self-auto">
                <Wallet size={13} /> {user.membership}
              </span>
            </div>
          </section>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="rounded-2xl border border-noir-200/70 bg-white p-4 text-center"
                >
                  <Icon size={18} className="mx-auto text-gold-600" />
                  <p className="mt-2 text-2xl font-extrabold text-noir-950">{s.value}</p>
                  <p className="text-xs font-medium text-noir-500">{s.label}</p>
                </div>
              );
            })}
          </div>

          {/* Recent order */}
          <section className="rounded-2xl border border-noir-200/70 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-noir-900">
                Recent Order
              </h2>
              <Link
                to={`/orders/${order.id}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700 hover:underline"
              >
                Track order <ChevronRight size={14} />
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                  <Truck size={22} />
                </div>
                <div>
                  <p className="text-sm font-bold text-noir-900">{order.id}</p>
                  <p className="text-xs text-noir-500">
                    {order.carrier} · Est. {formatDate(order.estimate)}
                  </p>
                </div>
              </div>
              <p className="text-sm font-extrabold text-noir-900">
                {formatPrice(order.total)}
              </p>
            </div>

            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-noir-100">
                <div className="h-full w-2/3 rounded-full bg-gold-400" />
              </div>
              <div className="mt-2 flex justify-between text-xs text-noir-500">
                <span>Confirmed</span>
                <span>Quality Check</span>
                <span className="font-semibold text-gold-700">Dispatched</span>
                <span>Delivered</span>
              </div>
            </div>
          </section>

          {/* Addresses */}
          <section className="rounded-2xl border border-noir-200/70 bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-noir-900">
              Saved Addresses
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Home', line: '12 Atelier Lane, Lagos, Nigeria' },
                { label: 'Office', line: '8 Design Square, London, UK' },
              ].map((a) => (
                <div
                  key={a.label}
                  className="rounded-xl border border-noir-200/70 bg-mist-50 p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-noir-900">
                    <MapPin size={15} className="text-gold-600" /> {a.label}
                  </div>
                  <p className="mt-1 text-sm text-noir-600">{a.line}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Wishlist */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-noir-900">
                Wishlist
              </h2>
              <Link
                to="/products"
                className="text-sm font-semibold text-gold-700 hover:underline"
              >
                Browse more
              </Link>
            </div>
            {wishlistProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-noir-200 p-8 text-center">
                <p className="text-sm text-noir-500">
                  Nothing saved yet — tap the heart on any product to save it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {wishlistProducts.slice(0, 6).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
