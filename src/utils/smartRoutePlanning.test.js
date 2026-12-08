import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateOpenRouteDistanceKm,
  calculateSmartRouteEstimate,
  estimateCoordinateDistanceKm,
  suggestEfficientStopOrder,
} from './smartRoutePlanning.js';

test('estimates coordinate-based road distance and rejects missing coordinates', () => {
  const ahmedabad = { lat: 23.0225, lng: 72.5714 };
  const vadodara = { lat: 22.3072, lng: 73.1812 };

  assert.ok(estimateCoordinateDistanceKm(ahmedabad, vadodara) > 100);
  assert.equal(estimateCoordinateDistanceKm(ahmedabad, ahmedabad), 8);
  assert.equal(estimateCoordinateDistanceKm(ahmedabad, { lat: 91, lng: 0 }), null);
});

test('suggests a shorter stop sequence while retaining every delivery', () => {
  const origin = { lat: 0, lng: 0 };
  const stops = [
    { id: 'far', lat: 0, lng: 8 },
    { id: 'near', lat: 0, lng: 1 },
    { id: 'nearby', lat: 1, lng: 1 },
  ];
  const suggested = suggestEfficientStopOrder(origin, stops);

  assert.deepEqual(suggested.map((stop) => stop.id), ['near', 'nearby', 'far']);
  assert.ok(calculateOpenRouteDistanceKm(origin, suggested)
    < calculateOpenRouteDistanceKm(origin, stops));
});

test('reports capacity overflow and a transparent cost and time estimate', () => {
  const estimate = calculateSmartRouteEstimate({
    origin: { lat: 0, lng: 0 },
    stops: [{ id: 'delivery', lat: 0, lng: 1, weightKg: 30 }],
    vehicle: { capacityKg: 20, averageSpeedKph: 30 },
    deliveryCharges: {
      baseCharge: 50,
      perKmCharge: 10,
      perKgCharge: 5,
      maximumCharge: 500,
      serviceTypeMultipliers: { bulk: 1 },
    },
  });

  assert.equal(estimate.valid, true);
  assert.equal(estimate.capacityExceeded, true);
  assert.equal(estimate.transportEstimate.total, 500);
  assert.equal(estimate.transportEstimate.breakdown.distanceCost, Math.round(estimate.distanceKm * 10));
  assert.ok(estimate.estimatedTravelTimeHours > 0);
});

test('keeps capacity summary available before a delivery stop is selected', () => {
  const estimate = calculateSmartRouteEstimate({
    origin: { lat: 23.0225, lng: 72.5714 },
    stops: [],
    vehicle: { capacityKg: 500, averageSpeedKph: 35 },
  });

  assert.equal(estimate.valid, false);
  assert.equal(estimate.cargoWeightKg, 0);
  assert.equal(estimate.capacityKg, 500);
  assert.equal(estimate.capacityExceeded, false);
});
