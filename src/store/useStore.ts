import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { products } from '../lib/products';
import type { CartLine } from '../lib/types';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  membership: string;
  since: string;
}

interface AddOptions {
  finish?: string;
  storage?: string;
  quantity?: number;
}

interface StoreState {
  cart: CartLine[];
  wishlist: string[];
  recentSearches: string[];
  user: AppUser | null;

  addToCart: (productId: string, opts?: AddOptions) => void;
  removeFromCart: (productId: string, finish?: string, storage?: string) => void;
  updateQty: (productId: string, quantity: number, finish?: string, storage?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  signIn: (user: AppUser) => void;
  signOut: () => void;
}

const lineKey = (l: CartLine) =>
  `${l.productId}__${l.finish ?? ''}__${l.storage ?? ''}`;

const defaultUser: AppUser = {
  id: 'u_maya',
  name: 'Maya Adeyemi',
  email: 'maya.adeyemi@example.com',
  avatar:
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  membership: 'Atelier Member',
  since: '2023',
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      recentSearches: ['Wireless headphones', 'OLED laptop', 'Mirrorless camera'],
      user: defaultUser,

      addToCart: (productId, opts = {}) =>
        set((state) => {
          const quantity = opts.quantity ?? 1;
          const incoming: CartLine = {
            productId,
            quantity,
            finish: opts.finish,
            storage: opts.storage,
          };
          const key = lineKey(incoming);
          const existing = state.cart.find((l) => lineKey(l) === key);
          if (existing) {
            return {
              cart: state.cart.map((l) =>
                lineKey(l) === key
                  ? { ...l, quantity: l.quantity + quantity }
                  : l,
              ),
            };
          }
          return { cart: [...state.cart, incoming] };
        }),

      removeFromCart: (productId, finish, storage) =>
        set((state) => ({
          cart: state.cart.filter(
            (l) =>
              lineKey(l) !==
              lineKey({ productId, quantity: 1, finish, storage }),
          ),
        })),

      updateQty: (productId, quantity, finish, storage) =>
        set((state) => {
          const key = lineKey({ productId, quantity: 1, finish, storage });
          if (quantity <= 0) {
            return { cart: state.cart.filter((l) => lineKey(l) !== key) };
          }
          return {
            cart: state.cart.map((l) =>
              lineKey(l) === key ? { ...l, quantity } : l,
            ),
          };
        }),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),

      isWishlisted: (productId) => get().wishlist.includes(productId),

      addRecentSearch: (query) =>
        set((state) => {
          const q = query.trim();
          if (!q) return state;
          const next = [q, ...state.recentSearches.filter((s) => s !== q)];
          return { recentSearches: next.slice(0, 6) };
        }),

      clearRecentSearches: () => set({ recentSearches: [] }),

      signIn: (user) => set({ user }),

      signOut: () => set({ user: null }),
    }),
    {
      name: 'lecman-store',
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        recentSearches: state.recentSearches,
        user: state.user,
      }),
    },
  ),
);

/* ---------- Derived selectors (pure helpers) ---------- */

export interface CartDetail {
  line: CartLine;
  product: (typeof products)[number];
  lineTotal: number;
}

export const cartDetails = (cart: CartLine[]): CartDetail[] =>
  cart
    .map((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product) return null;
      return { line, product, lineTotal: product.price * line.quantity };
    })
    .filter((x): x is CartDetail => x !== null);

export const cartCount = (cart: CartLine[]): number =>
  cart.reduce((sum, l) => sum + l.quantity, 0);

export const cartSubtotal = (cart: CartLine[]): number =>
  cart.reduce((sum, l) => {
    const product = products.find((p) => p.id === l.productId);
    return sum + (product ? product.price * l.quantity : 0);
  }, 0);
