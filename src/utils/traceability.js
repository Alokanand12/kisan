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

export function getTraceabilityId(productId) {
  const encoded = Array.from(String(productId ?? ''))
    .map((character) => character.codePointAt(0).toString(16).padStart(4, '0'))
    .join('')
    .toUpperCase();
  return `KS-${encoded || 'UNKNOWN'}`;
}

export function getTraceabilityProduct(products, traceabilityId) {
  return products.find((product) => getTraceabilityId(product.id) === traceabilityId);
}

export function getTraceabilityUrl(productId, origin = window.location.origin) {
  return `${origin}/traceability/${getTraceabilityId(productId)}`;
}

export function getDemoTraceRecord(product) {
  const seed = Array.from(String(product?.id ?? '')).reduce(
    (total, character) => total + character.codePointAt(0),
    0,
  );
  const harvestDate = product?.harvestDate || 'Sample date not recorded';
  return {
    id: getTraceabilityId(product?.id),
    farmer: product?.farmerName || product?.farmer || 'Demo marketplace seller',
    location: SAMPLE_FARM_LOCATIONS[seed % SAMPLE_FARM_LOCATIONS.length],
    harvestDate,
    quality: ['Sample grade A · appearance checked', 'Sample grade B · fresh produce', 'Sample quality review pending'][seed % 3],
    packaging: 'Sample status: reusable crate prepared',
    dispatch: 'Sample dispatch record · carrier not connected',
    deliveryStatus: 'Sample journey · awaiting local order association',
  };
}
