export const DELIVERY_FEE = 40;
export const PLATFORM_FEE = 10;
export const TOTAL_DELIVERY_FEE = DELIVERY_FEE + PLATFORM_FEE;
export const FREE_DELIVERY_THRESHOLD = 500;

/**
 * Shared delivery & platform fee breakdown for Cart and Checkout.
 */
export function getDeliveryCharges(subtotal = 0) {
  const safeSubtotal = Number(subtotal) || 0;
  return {
    deliveryFee: DELIVERY_FEE,
    platformFee: PLATFORM_FEE,
    totalDeliveryFee: TOTAL_DELIVERY_FEE,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    remainingForFreeDelivery: Math.max(0, FREE_DELIVERY_THRESHOLD - safeSubtotal),
  };
}
