/**
 * Validation utility for orders.
 */

export const validateOrder = (order) => {
  if (!order.id) return { isValid: false, error: 'Order ID is required' };
  if (!order.customerReference) return { isValid: false, error: 'Customer reference is required' };
  if (!order.items || order.items.length === 0) return { isValid: false, error: 'Order items are required' };

  // Validate items
  for (const item of order.items) {
    if (!item.id || !item.quantity || item.quantity <= 0) {
      return { isValid: false, error: `Invalid item: ${item.name || item.id}` };
    }
  }

  // Validate total calculation
  const calculatedTotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (Math.abs(order.total - calculatedTotal) > 0.01) {
    return { isValid: false, error: 'Order total mismatch' };
  }

  return { isValid: true };
};
