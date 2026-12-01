export const LOGISTICS_SAMPLE_LOCATIONS = [
  { city: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { city: 'Gandhinagar', state: 'Gujarat', lat: 23.2156, lng: 72.6369 },
  { city: 'Vadodara', state: 'Gujarat', lat: 22.3072, lng: 73.1812 },
  { city: 'Anand', state: 'Gujarat', lat: 22.5645, lng: 72.9289 },
  { city: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { city: 'Rajkot', state: 'Gujarat', lat: 22.3039, lng: 70.8022 },
  { city: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { city: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898 },
  { city: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
];

export function normalizeLogisticsAddress(value, fallback = 'Location pending') {
  if (value && typeof value === 'object') {
    return {
      ...value,
      name: value.name || '',
      street: value.street || value.address || '',
      city: value.city || '',
      state: value.state || '',
      pincode: value.pincode || '',
      phone: value.phone || '',
    };
  }

  if (typeof value === 'string' && value.trim()) {
    const parts = value.split(',').map((part) => part.trim()).filter(Boolean);
    const hasPincode = /^\d{6}$/.test(parts[parts.length - 1] || '');
    const pincode = hasPincode ? parts[parts.length - 1] : '';
    const localityParts = hasPincode ? parts.slice(0, -1) : parts;
    const state = localityParts.length > 1 ? localityParts[localityParts.length - 1] : '';
    const city = localityParts.length > 1
      ? localityParts[localityParts.length - 2]
      : (localityParts[0] || '');
    const streetParts = localityParts.slice(0, Math.max(0, localityParts.length - (state ? 2 : 1)));
    return {
      name: '',
      street: streetParts.join(', '),
      city,
      state,
      pincode,
      address: value.trim(),
    };
  }

  return { name: fallback, street: '', city: '', state: '', pincode: '' };
}

export function formatLogisticsLocation(value) {
  const address = normalizeLogisticsAddress(value);
  const locality = [address.city, address.state].filter(Boolean).join(', ');
  return [address.name || address.street, locality, address.pincode].filter(Boolean).join(' · ')
    || address.address
    || 'Location pending';
}

export function estimateRouteDistanceKm(fromCity, toCity) {
  const normalizeCity = (value) => {
    if (value && typeof value === 'object') return value.city || '';
    const text = String(value || '').trim();
    const exactMatch = LOGISTICS_SAMPLE_LOCATIONS.find((location) => location.city.toLowerCase() === text.toLowerCase());
    if (exactMatch) return exactMatch.city;
    return normalizeLogisticsAddress(text).city;
  };
  const fromName = normalizeCity(fromCity);
  const toName = normalizeCity(toCity);
  const from = LOGISTICS_SAMPLE_LOCATIONS.find((location) => location.city.toLowerCase() === fromName.toLowerCase());
  const to = LOGISTICS_SAMPLE_LOCATIONS.find((location) => location.city.toLowerCase() === toName.toLowerCase());
  if (!from || !to) return null;
  if (from.city === to.city) return 8;

  const radians = Math.PI / 180;
  const latitudeDelta = (to.lat - from.lat) * radians;
  const longitudeDelta = (to.lng - from.lng) * radians;
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(from.lat * radians)
    * Math.cos(to.lat * radians)
    * Math.sin(longitudeDelta / 2) ** 2;
  const directDistance = 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  return Math.max(1, Math.round(directDistance * 1.22));
}

function getSlabMultiplier(slabs, value) {
  const slab = slabs?.find((item) => value >= item.min && value < item.max)
    || slabs?.[slabs.length - 1];
  return Number(slab?.multiplier) > 0 ? Number(slab.multiplier) : 1;
}

export function calculateShippingEstimate({
  distanceKm,
  weightKg,
  deliveryType = 'standard',
  deliveryCharges = {},
}) {
  const distance = Number(distanceKm);
  const weight = Number(weightKg);
  if (!Number.isFinite(distance) || distance <= 0 || distance > 5000) {
    return { valid: false, error: 'Enter a route distance between 1 and 5,000 km.' };
  }
  if (!Number.isFinite(weight) || weight <= 0 || weight > 5000) {
    return { valid: false, error: 'Enter a package weight between 0.1 and 5,000 kg.' };
  }

  const baseCharge = Number(deliveryCharges.baseCharge ?? 50);
  const perKmCharge = Number(deliveryCharges.perKmCharge ?? 10);
  const perKgCharge = Number(deliveryCharges.perKgCharge ?? 5);
  const serviceMultiplier = Number(deliveryCharges.serviceTypeMultipliers?.[deliveryType] ?? 1);
  const distanceMultiplier = getSlabMultiplier(deliveryCharges.distanceSlabs, distance);
  const weightMultiplier = getSlabMultiplier(deliveryCharges.weightSlabs, weight);
  const distanceCost = distance * perKmCharge;
  const weightCost = weight * perKgCharge;
  const subtotal = (baseCharge + distanceCost + weightCost) * distanceMultiplier * weightMultiplier;
  const rawTotal = subtotal * (Number.isFinite(serviceMultiplier) && serviceMultiplier > 0 ? serviceMultiplier : 1);
  const minimum = Number(deliveryCharges.minimumCharge ?? 40);
  const maximum = Number(deliveryCharges.maximumCharge ?? 500);
  const total = Math.round(Math.min(maximum, Math.max(minimum, rawTotal)));
  const averageSpeed = deliveryType === 'express' || deliveryType === 'same_day' ? 45 : 30;
  const handlingHours = deliveryType === 'same_day' ? 2 : 4;
  const estimatedHours = Math.max(1, Math.ceil(distance / averageSpeed + handlingHours));

  return {
    valid: true,
    total,
    estimatedHours,
    breakdown: {
      baseCharge,
      distanceCost: Math.round(distanceCost),
      weightCost: Math.round(weightCost),
      distanceMultiplier,
      weightMultiplier,
      serviceMultiplier: Number.isFinite(serviceMultiplier) && serviceMultiplier > 0 ? serviceMultiplier : 1,
      minimum,
      maximum,
    },
  };
}
