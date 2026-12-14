import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  ClipboardCheck,
  Headphones,
  Package,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import { demoOrder, getOrder } from '../lib/orders';
import type { Order } from '../lib/types';
import { formatDate, formatPrice } from '../lib/format';
import { SmartImage } from '../components/ui/SmartImage';

const steps = [
  { key: 'confirmed', label: 'Order Confirmed', icon: Check },
  { key: 'quality-check', label: 'Atelier Quality Check', icon: ClipboardCheck },
  { key: 'dispatched', label: 'Dispatched · DHL Express', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

const statusIndex: Record<Order['status'], number> = {
  confirmed: 0,
  'quality-check': 1,
  dispatched: 2,
  delivered: 3,
};

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();

  const order = useMemo<Order>(() => {
    if (!id) return demoOrder();
    return getOrder(id) ?? demoOrder();
  }, [id]);

  const current = statusIndex[order.status];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/profile"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-noir-600 hover:text-noir-900"
      >
        <ArrowLeft size={15} /> Back to account
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center rounded-full bg-gold-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-gold-700 ring-1 ring-gold-400/30">
            Order {order.id}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-noir-950">Order Tracking</h1>
          <p className="mt-1 text-sm text-noir-500">
            Placed {formatDate(order.date)} · {order.carrier}
          </p>
        </div>
        <div className="rounded-2xl bg-mist-100 px-5 py-3 text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-noir-500">
            Estimated delivery
          </p>
          <p className="mt-0.5 text-lg font-extrabold text-noir-900">
            {formatDate(order.estimate)}
          </p>
        </div>
      </div>

      {/* Progress tracker */}
      <div className="mt-10 rounded-2xl border border-noir-200/70 bg-white p-6 sm:p-8">
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          {/* connector line (desktop) */}
          <div className="absolute left-0 right-0 top-5 hidden h-0.5 bg-noir-100 sm:block" />
          <div
            className="absolute left-0 top-5 hidden h-0.5 bg-gold-400 transition-all duration-700 sm:block"
            style={{ width: `${(current / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((step, i) => {
            const done = i <= current;
            const active = i === current;
            const Icon = step.icon;
            return (
              <div key={step.key} className="relative z-10 flex items-center gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    done
                      ? 'border-gold-400 bg-gold-400 text-noir-950'
                      : 'border-noir-200 bg-white text-noir-300'
                  } ${active ? 'ring-4 ring-gold-200' : ''}`}
                >
                  <Icon size={18} />
                </div>
                <div className="sm:mt-1">
                  <p
                    className={`text-sm font-semibold ${
                      done ? 'text-noir-900' : 'text-noir-400'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Shipment + items */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-noir-200/70 bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-noir-900">
              Shipment Details
            </h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-noir-500">Carrier</dt>
                <dd className="font-semibold text-noir-900">{order.carrier}</dd>
              </div>
              <div>
                <dt className="text-noir-500">Tracking number</dt>
                <dd className="font-semibold text-noir-900">{order.tracking}</dd>
              </div>
              <div>
                <dt className="text-noir-500">Status</dt>
                <dd className="font-semibold capitalize text-noir-900">
                  {steps[current].label}
                </dd>
              </div>
              <div>
                <dt className="text-noir-500">Est. delivery</dt>
                <dd className="font-semibold text-noir-900">
                  {formatDate(order.estimate)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-noir-200/70 bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-noir-900">
              Items in this order
            </h2>
            <ul className="mt-4 divide-y divide-noir-100">
              {order.lines.map((line) => (
                <li key={line.productId} className="flex items-center gap-3 py-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-mist-100">
                    <SmartImage
                      src={line.image}
                      alt={line.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${line.productId}`}
                      className="line-clamp-1 text-sm font-semibold text-noir-900 hover:text-gold-700"
                    >
                      {line.name}
                    </Link>
                    <p className="text-xs text-noir-500">Qty {line.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-noir-900">
                    {formatPrice(line.price * line.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Summary + concierge */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-noir-200/70 bg-mist-100 p-5">
            <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-noir-900">
              Order Summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-noir-500">Subtotal</dt>
                <dd className="font-semibold text-noir-900">{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-noir-500">Shipping</dt>
                <dd className="font-semibold text-noir-900">
                  {order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-noir-500">Tax</dt>
                <dd className="font-semibold text-noir-900">{formatPrice(order.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-noir-200 pt-3 text-base">
                <dt className="font-bold text-noir-900">Total</dt>
                <dd className="font-extrabold text-noir-900">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl bg-noir-900 p-5 text-white">
            <div className="flex items-center gap-2 text-gold-300">
              <Headphones size={18} />
              <h2 className="text-sm font-bold uppercase tracking-[0.15em]">
                Atelier Concierge
              </h2>
            </div>
            <p className="mt-3 text-sm text-white/70">
              Questions about your order? Our concierge is here for you, seven days a
              week.
            </p>
            <Link
              to="/profile"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
            >
              Contact concierge
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
