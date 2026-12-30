const EARTH_RADIUS_KM = 6371;
const STOP_HANDLING_MINUTES = 15;

function toRadians(deg) {
  return (Number(deg) * Math.PI) / 180;
}

export function isValidGeoPoint(point) {
  const lat = Number(point?.lat);
  const lng = Number(point?.lng);
  return (
    point?.lat !== null &&
    point?.lat !== undefined &&
    point?.lat !== '' &&
    point?.lng !== null &&
    point?.lng !== undefined &&
    point?.lng !== '' &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    Number.isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Pure Haversine great-circle distance in kilometers between two { lat, lng } points.
 */
export function haversineDistanceKm(from, to) {
  if (!isValidGeoPoint(from) || !isValidGeoPoint(to)) return 0;
  const dLat = toRadians(Number(to.lat) - Number(from.lat));
  const dLng = toRadians(Number(to.lng) - Number(from.lng));
  const lat1 = toRadians(Number(from.lat));
  const lat2 = toRadians(Number(to.lat));

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(1 - Math.min(1, a)));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

/**
 * Total open-route Haversine distance starting at `origin` through `stops`.
 */
export function calculateHaversineRouteKm(origin, stops = []) {
  if (!isValidGeoPoint(origin) || !Array.isArray(stops) || stops.length === 0) return 0;
  let total = 0;
  let prev = origin;
  for (const stop of stops) {
    total += haversineDistanceKm(prev, stop);
    prev = stop;
  }
  return Math.round(total * 10) / 10;
}

/**
 * Greedy Nearest-Neighbour heuristic starting from `origin`.
 */
export function nearestNeighbourRoute(origin, stops = []) {
  if (!isValidGeoPoint(origin) || !Array.isArray(stops) || stops.length === 0) return [];
  const remaining = [...stops];
  const ordered = [];
  let current = origin;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = haversineDistanceKm(current, remaining[0]);

    for (let i = 1; i < remaining.length; i += 1) {
      const dist = haversineDistanceKm(current, remaining[i]);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    current = remaining[bestIdx];
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }

  return ordered;
}

/**
 * 2-opt local search refinement for an open route starting at `origin`.
 * Reverses sub-segments [i..j] whenever doing so strictly reduces total Haversine distance.
 */
export function twoOptImprove(origin, initialStops = []) {
  if (!isValidGeoPoint(origin) || !Array.isArray(initialStops) || initialStops.length < 3) {
    return [...initialStops];
  }

  let bestOrder = [...initialStops];
  let bestDistance = calculateHaversineRouteKm(origin, bestOrder);
  let improved = true;
  let guard = 0;

  while (improved && guard < 100) {
    improved = false;
    guard += 1;

    for (let i = 0; i < bestOrder.length - 1; i += 1) {
      for (let j = i + 1; j < bestOrder.length; j += 1) {
        const candidate = [
          ...bestOrder.slice(0, i),
          ...bestOrder.slice(i, j + 1).reverse(),
          ...bestOrder.slice(j + 1),
        ];
        const candidateDistance = calculateHaversineRouteKm(origin, candidate);
        if (candidateDistance + 0.05 < bestDistance) {
          bestOrder = candidate;
          bestDistance = candidateDistance;
          improved = true;
        }
      }
    }
  }

  return bestOrder;
}

const VEHICLE_FUEL_PROFILE = {
  cycle: { speedKph: 15, mileageKmPerL: 0, fuelPricePerL: 0 },
  bike: { speedKph: 30, mileageKmPerL: 45, fuelPricePerL: 96 },
  electric: { speedKph: 30, mileageKmPerL: 65, fuelPricePerL: 85 },
  van: { speedKph: 35, mileageKmPerL: 14, fuelPricePerL: 96 },
  truck: { speedKph: 40, mileageKmPerL: 7, fuelPricePerL: 92 },
};

function computeRouteStats(origin, stops, vehicleId = 'van') {
  const distanceKm = calculateHaversineRouteKm(origin, stops);
  const profile = VEHICLE_FUEL_PROFILE[vehicleId] || VEHICLE_FUEL_PROFILE.van;
  const travelHours = distanceKm / profile.speedKph;
  const stopHours = (stops.length * STOP_HANDLING_MINUTES) / 60;
  const estimatedTimeHours = Math.round((travelHours + stopHours) * 10) / 10;
  const fuelCostInr =
    profile.mileageKmPerL > 0
      ? Math.round((distanceKm / profile.mileageKmPerL) * profile.fuelPricePerL)
      : 0;

  return { distanceKm, estimatedTimeHours, fuelCostInr };
}

/**
 * Optimizes delivery stops using Nearest-Neighbour + 2-opt and compares against
 * the un-optimized selection order.
 */
export function optimizeRouteWithComparison({ origin, stops = [], vehicleId = 'van' }) {
  const validStops = (Array.isArray(stops) ? stops : []).filter(isValidGeoPoint);
  if (!isValidGeoPoint(origin) || validStops.length === 0) {
    return {
      valid: false,
      unoptimizedStops: [],
      optimizedStops: [],
      unoptimized: { distanceKm: 0, estimatedTimeHours: 0, fuelCostInr: 0 },
      optimized: { distanceKm: 0, estimatedTimeHours: 0, fuelCostInr: 0 },
      distanceSavedKm: 0,
      distanceSavedPercent: 0,
      timeSavedHours: 0,
      fuelSavedInr: 0,
    };
  }

  const nnStops = nearestNeighbourRoute(origin, validStops);
  const optimizedStops = twoOptImprove(origin, nnStops);

  const unoptimized = computeRouteStats(origin, validStops, vehicleId);
  const optimized = computeRouteStats(origin, optimizedStops, vehicleId);

  const distanceSavedKm = Math.max(0, Math.round((unoptimized.distanceKm - optimized.distanceKm) * 10) / 10);
  const distanceSavedPercent =
    unoptimized.distanceKm > 0
      ? Math.max(0, Math.round((distanceSavedKm / unoptimized.distanceKm) * 1000) / 10)
      : 0;
  const timeSavedHours = Math.max(
    0,
    Math.round((unoptimized.estimatedTimeHours - optimized.estimatedTimeHours) * 10) / 10,
  );
  const fuelSavedInr = Math.max(0, unoptimized.fuelCostInr - optimized.fuelCostInr);

  return {
    valid: true,
    unoptimizedStops: validStops,
    optimizedStops,
    unoptimized,
    optimized,
    distanceSavedKm,
    distanceSavedPercent,
    timeSavedHours,
    fuelSavedInr,
  };
}
