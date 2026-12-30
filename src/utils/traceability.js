import { getStorageItem } from './storage';

const SAMPLE_FARM_LOCATIONS = [
  'Pune District, Maharashtra',
  'Ludhiana, Punjab',
  'Anand, Gujarat',
  'Meerut, Uttar Pradesh',
  'Karnal, Haryana',
  'Coimbatore, Tamil Nadu',
  'Warangal, Telangana',
  'Wayanad, Kerala',
];

export const TRACEABILITY_JOURNEY_STAGES = [
  { key: 'harvested', label: 'Harvested', description: 'Produce harvested at farm' },
  { key: 'quality', label: 'Quality checked', description: 'Freshness & grade inspection' },
  { key: 'packed', label: 'Packed', description: 'Prepared for dispatch' },
  { key: 'picked_up', label: 'Picked up', description: 'Collected by logistics partner' },
  { key: 'in_transit', label: 'In transit', description: 'En route to destination' },
  { key: 'delivered', label: 'Delivered', description: 'Received by buyer' },
];

export function getTraceabilityId(productId) {
  const encoded = Array.from(String(productId ?? ''))
    .map((character) => character.codePointAt(0).toString(16).padStart(4, '0'))
    .join('')
    .toUpperCase();
  return `KS-${encoded || 'UNKNOWN'}`;
}

export function getTraceabilityProduct(products, traceabilityId) {
  return (Array.isArray(products) ? products : []).find(
    (product) => getTraceabilityId(product.id) === traceabilityId,
  );
}

export function getTraceabilityUrl(productId, origin = window.location.origin) {
  return `${origin}/traceability/${getTraceabilityId(productId)}`;
}

function fieldEntry(farmerValue, fallbackValue) {
  const trimmed = typeof farmerValue === 'string' ? farmerValue.trim() : farmerValue;
  if (trimmed !== undefined && trimmed !== null && trimmed !== '') {
    return { value: String(trimmed), source: 'Farmer declared' };
  }
  return { value: String(fallbackValue), source: 'Demo data' };
}

function resolveFarmLocation(product, seed) {
  const parts = [product?.village || product?.farmerVillage, product?.district, product?.state]
    .map((p) => String(p || '').trim())
    .filter(Boolean);
  if (parts.length > 0) return { value: parts.join(', '), source: 'Farmer declared' };
  if (product?.location && String(product.location).trim()) {
    return { value: String(product.location).trim(), source: 'Farmer declared' };
  }
  return {
    value: SAMPLE_FARM_LOCATIONS[seed % SAMPLE_FARM_LOCATIONS.length],
    source: 'Demo data',
  };
}

export function findProductShipment(productId) {
  const shipments = getStorageItem('kisansetu_shipments', []);
  if (!Array.isArray(shipments)) return null;
  const pid = String(productId ?? '');
  return (
    shipments.find((shipment) => {
      if (Array.isArray(shipment.items) && shipment.items.some((item) => String(item.productId ?? item.id) === pid)) {
        return true;
      }

      if (shipment.productId && String(shipment.productId) === pid) return true;
      return false;
    }) || null
  );
}

export function findOrderShipment(orderId) {
  const shipments = getStorageItem('kisansetu_shipments', []);
  if (!Array.isArray(shipments)) return null;
  const id = String(orderId ?? '');
  return shipments.find((shipment) => (
    String(shipment.orderId ?? '') === id
    || (Array.isArray(shipment.orderIds) && shipment.orderIds.some((entry) => String(entry) === id))
  )) || null;
}

export function getTraceabilityOrder(traceabilityId) {
  const orders = getStorageItem('kisansetu_orders', []);
  if (!Array.isArray(orders)) return null;
  for (const order of orders) {
    const items = Array.isArray(order?.items) ? order.items : [];
    const item = items.find((entry) => getTraceabilityId(entry?.productId ?? entry?.id) === traceabilityId);
    if (item) return { order, item };
  }
  return null;
}

export function getOrderBasedTraceRecord(order, item) {
  if (!order || !item) return null;
  const productId = String(item.productId ?? item.id ?? '');
  const id = getTraceabilityId(productId);
  const shipment = findOrderShipment(order.id) || findProductShipment(productId);
  const stageIndex = shipment ? shipmentStatusToStageIndex(shipment.status) : -1;
  const farmerName = String(item.farmerName || order.farmerName || 'Order seller');
  const location = String(order.address?.city || order.address?.state || order.deliveryAddress?.city || 'Order-based location not recorded');
  const field = (value, fallback) => ({
    value: String(value || fallback),
    source: value ? 'Order record' : 'Demo data',
  });
  return {
    id,
    productId,
    productName: item.name || item.crop || 'Order produce',
    category: item.category || item.crop || 'Produce',
    farmerName,
    farmerVerified: false,
    shipment,
    shipmentStatus: shipment ? String(shipment.status || 'order_placed') : 'Dispatch pending',
    currentStageIndex: stageIndex,
    order,
    orderItem: item,
    isOrderBased: true,
    fields: {
      farmer: field(farmerName, 'Order seller'),
      location: field(location, 'Order-based location not recorded'),
      harvestDate: field(item.harvestDate, 'Not recorded in order'),
      farmingMethod: field(item.farmingMethod, 'Not recorded in order'),
      fertilizerUsed: field(item.fertilizerUsed, 'Not recorded in order'),
      certification: field(item.certification, 'Not recorded in order'),
      batchNumber: field(item.batchNumber, 'Not recorded in order'),
      packingDate: field(item.packingDate, 'Not recorded in order'),
      quality: field(item.qualityGrade, 'Not recorded in order'),
    },
    location,
    farmer: farmerName,
    harvestDate: item.harvestDate || 'Not recorded in order',
    quality: item.qualityGrade || 'Not recorded in order',
    packaging: item.packingDate || 'Not recorded in order',
    dispatch: shipment ? `Shipment ${shipment.trackingNumber || shipment.id} · ${shipment.status}` : 'Dispatch pending',
    deliveryStatus: shipment ? String(shipment.status).replace(/_/g, ' ') : 'Dispatch pending',
  };
}

function shipmentStatusToStageIndex(status) {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'delivered') return 5;
  if (['in_transit', 'out_for_delivery', 'attempted'].includes(normalized)) return 4;
  if (normalized === 'picked_up') return 3;
  if (['assigned', 'order_confirmed', 'order_placed'].includes(normalized)) return 2;
  return 2;
}

export function getDemoTraceRecord(product) {
  const seed = Array.from(String(product?.id ?? '')).reduce(
    (total, character) => total + character.codePointAt(0),
    0,
  );
  const id = getTraceabilityId(product?.id);
  const shipment = product?.id ? findProductShipment(product.id) : null;
  const stageIndex = shipment ? shipmentStatusToStageIndex(shipment.status) : -1;

  const location = resolveFarmLocation(product, seed);
  const farmer = fieldEntry(product?.farmerName || product?.farmer, 'Demo marketplace seller');
  const harvestDate = fieldEntry(product?.harvestDate, 'Sample date not recorded');
  const farmingMethod = fieldEntry(
    product?.farmingMethod || (product?.organic ? 'Organic' : ''),
    ['Natural', 'Conventional', 'Integrated'][seed % 3],
  );
  const fertilizerUsed = fieldEntry(
    product?.fertilizerUsed,
    product?.organic ? 'Vermicompost & neem cake' : 'Balanced NPK (sample)',
  );
  const certification = fieldEntry(
    product?.certification,
    product?.organic ? 'Self-declared organic (demo)' : 'None declared',
  );
  const batchNumber = fieldEntry(
    product?.batchNumber,
    `BATCH-${id.slice(3, 11)}`,
  );
  const packingDate = fieldEntry(
    product?.packingDate,
    'Pending harvest packing (demo)',
  );
  const quality = fieldEntry(
    product?.qualityGrade,
    ['Sample grade A · appearance checked', 'Sample grade B · fresh produce'][seed % 2],
  );

  return {
    id,
    productId: String(product?.id ?? ''),
    productName: product?.name || 'Farm Produce',
    category: product?.category || 'Produce',
    farmerName: farmer.value,
    farmerVerified: Boolean(product?.farmerVerified || product?.organic || product?.certification),
    shipment,
    shipmentStatus: shipment ? String(shipment.status || 'order_placed') : 'Dispatch pending',
    currentStageIndex: stageIndex,
    fields: {
      farmer,
      location,
      harvestDate,
      farmingMethod,
      fertilizerUsed,
      certification,
      batchNumber,
      packingDate,
      quality,
    },
    // Flat string helpers for backwards compatibility
    location: location.value,
    farmer: farmer.value,
    harvestDate: harvestDate.value,
    quality: quality.value,
    packaging: packingDate.value,
    dispatch: shipment ? `Shipment ${shipment.trackingNumber || shipment.id} · ${shipment.status}` : 'Dispatch pending',
    deliveryStatus: shipment ? String(shipment.status).replace(/_/g, ' ') : 'Dispatch pending',
  };
}

/**
 * Computes a deterministic SHA-256 tamper-evident fingerprint using Web Crypto API.
 */
export async function computeTraceabilityHash(record) {
  const payload = JSON.stringify({
    id: record?.id || '',
    productId: record?.productId || '',
    productName: record?.productName || '',
    farmer: record?.fields?.farmer?.value || record?.farmer || '',
    location: record?.fields?.location?.value || record?.location || '',
    harvestDate: record?.fields?.harvestDate?.value || record?.harvestDate || '',
    farmingMethod: record?.fields?.farmingMethod?.value || '',
    fertilizerUsed: record?.fields?.fertilizerUsed?.value || '',
    certification: record?.fields?.certification?.value || '',
    batchNumber: record?.fields?.batchNumber?.value || '',
    packingDate: record?.fields?.packingDate?.value || '',
  });

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  // Fallback non-crypto checksum only if subtle crypto is unavailable
  let hash = 0;
  for (let i = 0; i < payload.length; i += 1) {
    hash = (hash * 31 + payload.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
