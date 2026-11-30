/**
 * Validation utility for shipments.
 */

export const validateShipment = (shipment) => {
  if (!shipment.id) return { isValid: false, error: 'Shipment ID is required' };
  if (!shipment.orderId) return { isValid: false, error: 'Associated order ID is required' };
  if (!['Pending', 'Shipped', 'Delivered', 'Cancelled'].includes(shipment.status)) {
    return { isValid: false, error: 'Invalid shipment status' };
  }
  return { isValid: true };
};
