import type { CartLine, Order, OrderLine } from './types';
import { products } from './products';

const KEY = 'lecman-orders';

const readAll = (): Record<string, Order> => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, Order>) : {};
  } catch {
    return {};
  }
};

const writeAll = (orders: Record<string, Order>) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(orders));
  } catch {
    /* ignore quota errors */
  }
};

export const buildOrder = (
  cart: CartLine[],
  totals: { subtotal: number; shipping: number; tax: number; total: number },
): Order => {
  const lines: OrderLine[] = cart
    .map((l) => {
      const p = products.find((x) => x.id === l.productId);
      if (!p) return null;
      return {
        productId: p.id,
        name: p.name,
        image: p.image,
        price: p.price,
        quantity: l.quantity,
      };
    })
    .filter((x): x is OrderLine => x !== null);

  const id = `LEC-${Math.floor(100000 + Math.random() * 900000)}`;
  const eta = new Date();
  eta.setDate(eta.getDate() + 5);

  const order: Order = {
    id,
    date: new Date().toISOString(),
    status: 'confirmed',
    estimate: eta.toISOString(),
    carrier: 'DHL Express',
    tracking: `DHL${Math.floor(100000000 + Math.random() * 900000000)}`,
    lines,
    ...totals,
  };

  const all = readAll();
  all[id] = order;
  writeAll(all);
  return order;
};

export const getOrder = (id: string): Order | undefined => readAll()[id];

export const demoOrder = (): Order => {
  const sample = products.slice(0, 2);
  const lines: OrderLine[] = sample.map((p) => ({
    productId: p.id,
    name: p.name,
    image: p.image,
    price: p.price,
    quantity: 1,
  }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const tax = subtotal * 0.08;
  const eta = new Date();
  eta.setDate(eta.getDate() + 3);
  return {
    id: 'LEC-DEMO01',
    date: new Date().toISOString(),
    status: 'dispatched',
    estimate: eta.toISOString(),
    carrier: 'DHL Express',
    tracking: 'DHL489201733',
    lines,
    subtotal,
    shipping: 0,
    tax,
    total: subtotal + tax,
  };
};
