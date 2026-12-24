import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import productsData from '@/data/products.json';
import type { Product, ProductVariant } from '@/types';

export interface CartItem extends Product {
  quantity: number;
  cartKey?: string;
}

export const getCartItemKey = (item: Pick<Product, 'id' | 'size'> & { cartKey?: string }) =>
  item.cartKey ?? `${item.id}:${item.size}`;

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, variant?: ProductVariant) => void;
  removeItem: (cartKey: string) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const products = productsData as Product[];
const productsById = new Map(products.map((product) => [product.id, product]));

const cartStorage = createJSONStorage<CartStore>(() => {
  if (typeof window === 'undefined') throw new Error('Cart storage is client-only');

  return {
    getItem: (name) => {
      const stored = localStorage.getItem(name);
      if (!stored) return null;

      try {
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
        if ('state' in parsed) return stored;

        const items = Object.entries(parsed as Record<string, unknown>).flatMap(([id, quantity]) => {
          const product = productsById.get(id);
          if (!product || typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1) {
            return [];
          }
          return [{ ...product, cartKey: getCartItemKey(product), quantity }];
        });

        return JSON.stringify({ state: { items }, version: 0 });
      } catch {
        return null;
      }
    },
    setItem: (name, value) => localStorage.setItem(name, value),
    removeItem: (name) => localStorage.removeItem(name),
  };
});

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, variant = { size: product.size, price: product.price }) => {
        const cartKey = `${product.id}:${variant.size}`;
        const cartItem = { ...product, ...variant, cartKey, quantity: 1 };
        set((state) => {
          const existingItem = state.items.find((item) => getCartItemKey(item) === cartKey);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                getCartItemKey(item) === cartKey
                  ? { ...item, cartKey, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return { items: [...state.items, cartItem] };
        });
      },
      removeItem: (cartKey) => {
        set((state) => ({
          items: state.items.filter((item) => getCartItemKey(item) !== cartKey),
        }));
      },
      updateQuantity: (cartKey, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            getCartItemKey(item) === cartKey ? { ...item, quantity: Math.max(1, quantity) } : item
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      getCartTotal: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
      },
      getCartCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'anant-ayurveda-cart',
      storage: cartStorage,
    }
  )
);
