import productsData from '@/data/products.json';
import type { Product } from '@/types';

const catalog = productsData as Product[];

export type PricedItem = {
  productId: string;
  name: string;
  size?: string;
  quantity: number;
  price: number;
};

/**
 * Server-side pricing: the client only sends product id, size and quantity.
 * Prices always come from the catalog, never from the request body.
 */
export function priceCart(rawItems: unknown): { items: PricedItem[]; total: number } | { error: string } {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    return { error: 'Cart is empty' };
  }
  const items: PricedItem[] = [];
  let total = 0;
  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') return { error: 'Invalid cart item' };
    const { id, size, quantity } = raw as Record<string, unknown>;
    if (typeof id !== 'string' || typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return { error: 'Invalid cart item' };
    }
    const product = catalog.find((p) => p.id === id);
    if (!product) return { error: 'Unknown product' };
    let price = product.price;
    let chosenSize = product.size;
    if (product.variants && product.variants.length > 0) {
      const variant = product.variants.find((v) => v.size === size) ?? product.variants[0];
      price = variant.price;
      chosenSize = variant.size;
    } else if (typeof size === 'string' && size) {
      chosenSize = size;
    }
    items.push({ productId: product.id, name: product.name, size: chosenSize, quantity, price });
    total += price * quantity;
  }
  return { items, total };
}
