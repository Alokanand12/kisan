import { calculateShippingEstimate } from './logisticsCalculations.js';

export const DEMO_ROUTE_VEHICLES = [
  { id: 'cycle', label: 'Bicycle', capacityKg: 20, averageSpeedKph: 15 },
  { id: 'bike', label: 'Bike / scooter', capacityKg: 50, averageSpeedKph: 30 },
  { id: 'electric', label: 'Electric vehicle', capacityKg: 100, averageSpeedKph: 30 },
  { id: 'van', label: 'Van / mini truck', capacityKg: 500, averageSpeedKph: 35 },
  { id: 'truck', label: 'Truck', capacityKg: 2000, averageSpeedKph: 40 },
];

const EARTH_RADIUS_KM = 6371;
const ROAD_DISTANCE_FACTOR = 1.22;
const STOP_HANDLING_MINUTES = 15;

function isValidCoordinate(point) {
  return point?.lat !== null
    && point?.lat !== undefined
    && point?.lat !== ''
    && point?.lng !== null
    && point?.lng !== undefined
    && point?.lng !== ''
    && Number.isFinite(Number(point.lat))
    && Number(point.lat) >= -90
    && Number(point.lat) <= 90
    && Number.isFinite(Number(point?.lng))
    && Number(point.lng) >= -180
    && Number(point.lng) <= 180;
}

function roundToTenth(value) {
  return Math.round(value * 10) / 10;
}

export function estimateCoordinateDistanceKm(from, to) {
  if (!isValidCoordinate(from) || !isValidCoordinate(to)) return null;

  const radians = Math.PI / 180;
  const latitudeDelta = (Number(to.lat) - Number(from.lat)) * radians;
  const longitudeDelta = (Number(to.lng) - Number(from.lng)) * radians;
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(Number(from.lat) * radians)
    * Math.cos(Number(to.lat) * radians)
    * Math.sin(longitudeDelta / 2) ** 2;
  const directDistance = EARTH_RADIUS_KM
    * 2
    * Math.atan2(Math.sqrt(Math.min(1, haversine)), Math.sqrt(1 - Math.min(1, haversine)));

  return directDistance === 0
    ? 8
    : roundToTenth(directDistance * ROAD_DISTANCE_FACTOR);
}

export function calculateOpenRouteDistanceKm(origin, stops) {
  const locations = [origin, ...stops];
  if (locations.length < 2) return 0;

  let distanceKm = 0;
  for (let index = 1; index < locations.length; index += 1) {
    const legDistance = estimateCoordinateDistanceKm(locations[index - 1], locations[index]);
    if (legDistance === null) return null;
    distanceKm += legDistance;
  }
  return roundToTenth(distanceKm);
}

export function suggestEfficientStopOrder(origin, stops) {
  const remaining = [...stops];
  const orderedStops = [];
  let current = origin;

  while (remaining.length) {
    let nearestIndex = 0;
    let nearestDistance = estimateCoordinateDistanceKm(current, remaining[0]);
    if (nearestDistance === null) return [];

    for (let index = 1; index < remaining.length; index += 1) {
      const candidateDistance = estimateCoordinateDistanceKm(current, remaining[index]);
      if (candidateDistance === null) return [];
      const candidateKey = String(remaining[index].id || remaining[index].label || '');
      const nearestKey = String(remaining[nearestIndex].id || remaining[nearestIndex].label || '');
      if (candidateDistance < nearestDistance
        || (candidateDistance === nearestDistance && candidateKey.localeCompare(nearestKey) < 0)) {
        nearestIndex = index;
        nearestDistance = candidateDistance;
      }
    }

    current = remaining[nearestIndex];
    orderedStops.push(remaining.splice(nearestIndex, 1)[0]);
  }

  let improved = true;
  while (improved && orderedStops.length > 2) {
    improved = false;
    for (let start = 0; start < orderedStops.length - 1; start += 1) {
      for (let end = start + 1; end < orderedStops.length; end += 1) {
        const candidate = [
          ...orderedStops.slice(0, start),
          ...orderedStops.slice(start, end + 1).reverse(),
          ...orderedStops.slice(end + 1),
        ];
        const currentDistance = calculateOpenRouteDistanceKm(origin, orderedStops);
        const candidateDistance = calculateOpenRouteDistanceKm(origin, candidate);
        if (candidateDistance !== null && currentDistance !== null
          && candidateDistance < currentDistance - 0.1) {
          orderedStops.splice(0, orderedStops.length, ...candidate);
          improved = true;
        }
      }
    }
  }

  return orderedStops;
}

export function calculateSmartRouteEstimate({
  origin,
  stops,
  vehicle,
  deliveryCharges = {},
}) {
  const capacityKg = Number(vehicle?.capacityKg) || 0;
  const cargoWeightKg = roundToTenth(stops.reduce(
    (total, stop) => total + Math.max(0, Number(stop.weightKg) || 0),
    0,
  ));
  if (!isValidCoordinate(origin) || !stops.length) {
    return {
      valid: false,
      error: 'Choose a pickup location and at least one delivery stop.',
      legs: [],
      distanceKm: 0,
      cargoWeightKg,
      capacityKg,
      capacityExceeded: cargoWeightKg > capacityKg,
      estimatedTravelTimeHours: 0,
      transportEstimate: null,
    };
  }

  const legs = [];
  let previousLocation = origin;
  for (const stop of stops) {
    const distanceKm = estimateCoordinateDistanceKm(previousLocation, stop);
    if (distanceKm === null) {
      return { valid: false, error: 'A selected stop does not have valid sample coordinates.' };
    }
    legs.push({ stop, distanceKm });
    previousLocation = stop;
  }

  const distanceKm = roundToTenth(legs.reduce((total, leg) => total + leg.distanceKm, 0));
  const averageSpeedKph = Number(vehicle?.averageSpeedKph) || 30;
  const estimatedTravelTimeHours = roundToTenth(
    distanceKm / averageSpeedKph + (stops.length * STOP_HANDLING_MINUTES) / 60,
  );
  const transportEstimate = calculateShippingEstimate({
    distanceKm: Math.max(1, distanceKm),
    weightKg: Math.max(0.1, cargoWeightKg),
    deliveryType: 'bulk',
    deliveryCharges,
  });

  return {
    valid: true,
    legs,
    distanceKm,
    cargoWeightKg,
    capacityKg,
    capacityExceeded: cargoWeightKg > capacityKg,
    estimatedTravelTimeHours,
    transportEstimate,
  };
}
