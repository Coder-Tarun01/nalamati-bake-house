import type { ProductItem } from '../types/bakery';

/**
 * Cake pricing rules for Nalamati's Bake House.
 *
 * - `price` is the 500g (half kg) price; `priceFull` is the 1kg price.
 * - Eggless is an add-on: +₹50 for 500g, +₹100 for 1kg (per-product overridable).
 * - Chocolate cakes never offer eggless (also enforced by the API).
 * - 2kg and above is a custom order: no fixed price on the site, handled by WhatsApp quote.
 */
export const SIZE_HALF_KG = '500g';
export const SIZE_ONE_KG = '1kg';
export const CUSTOM_ORDER_MIN_KG = 2;

const CHOCOLATE_PATTERN = /choc|truffle/i;

export function isChocolateFlavour(...values: (string | undefined)[]): boolean {
  return CHOCOLATE_PATTERN.test(values.filter(Boolean).join(' '));
}

export function isChocolateProduct(product: ProductItem): boolean {
  return isChocolateFlavour(product.name, ...(product.flavors ?? []));
}

/** Price for the chosen size (falls back to the 500g base price). */
export function priceForSize(product: ProductItem, size?: string): number {
  if (size === SIZE_ONE_KG && typeof product.priceFull === 'number' && product.priceFull > 0) {
    return product.priceFull;
  }
  return product.price;
}

/** Eggless surcharge for the chosen size (0 when the option isn't offered). */
export function egglessSurchargeFor(product: ProductItem, size?: string): number {
  if (!product.isEgglessAvailable) return 0;
  if (size === SIZE_ONE_KG) return product.egglessSurchargeFull ?? 100;
  return product.egglessSurcharge ?? 50;
}

/** What one unit actually costs, including the eggless add-on. */
export function unitPriceFor(
  product: ProductItem,
  size?: string,
  isEggless?: boolean
): number {
  return priceForSize(product, size) + (isEggless ? egglessSurchargeFor(product, size) : 0);
}

export function lineTotal(item: { product: ProductItem; quantity: number; unitPrice?: number }): number {
  return (item.unitPrice ?? item.product.price) * item.quantity;
}
