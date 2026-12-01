export const DEMO_BULK_PRICE_TIERS = [
  { minQuantity: 10, discountPercent: 5 },
  { minQuantity: 25, discountPercent: 10 },
];

export function getProductBasePrice(product) {
  const price = Number(product?.basePrice ?? product?.price ?? product?.pricePerUnit ?? product?.pricePerKg);
  return Number.isFinite(price) && price >= 0 ? price : 0;
}

export function getMinimumOrderQuantity(product) {
  const minimum = Number(product?.minimumOrderQuantity ?? product?.minOrderQuantity);
  return Number.isFinite(minimum) && minimum > 0 ? minimum : 1;
}

export function getBulkTier(quantity, tiers = DEMO_BULK_PRICE_TIERS) {
  const normalizedQuantity = Number(quantity);
  return [...tiers]
    .filter((tier) => Number(tier.minQuantity ?? tier.quantity) > 0)
    .sort((left, right) => Number(left.minQuantity ?? left.quantity) - Number(right.minQuantity ?? right.quantity))
    .filter((tier) => normalizedQuantity >= Number(tier.minQuantity ?? tier.quantity))
    .pop() || null;
}

export function getBulkUnitPrice(basePrice, quantity, tiers = DEMO_BULK_PRICE_TIERS) {
  const price = Number(basePrice);
  if (!Number.isFinite(price) || price < 0) return 0;
  const tier = getBulkTier(quantity, tiers);
  const discount = Number(tier?.discountPercent ?? tier?.discount ?? 0);
  return Math.round(price * (1 - Math.min(100, Math.max(0, discount)) / 100) * 100) / 100;
}
