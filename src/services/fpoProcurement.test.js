import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAssociatedListings,
  buildCombinedInventory,
  transitionProcurementRequest,
  validateProcurementContributions,
} from './fpoProcurement.js';

const farmers = [
  { id: 'farmer-a', name: 'Farmer A', location: 'Nashik' },
  { id: 'farmer-b', name: 'Farmer B', location: 'Pune' },
];

const products = [
  { id: 'tomato-a', name: 'Desi Tomato', farmerName: 'Farmer A', quantity: 80, unit: 'kg', pricePerUnit: 30 },
  { id: 'tomato-a2', name: 'Tomato Roma', farmerName: 'Farmer A', quantity: 15, unit: 'kg', pricePerUnit: 32 },
  { id: 'tomato-b', name: 'Tomato', farmerName: 'Farmer B', quantity: 70, unit: 'kg', pricePerUnit: 35 },
  { id: 'onion-a', name: 'Onion', farmerName: 'Farmer A', quantity: 50, unit: 'kg', pricePerUnit: 25 },
];

const requirement = {
  id: 'tomato-request',
  crop: 'Tomato',
  cropKey: 'tomato',
  quantity: 120,
  unit: 'kg',
  targetPrice: 40,
};

test('combines same-crop stock and subtracts quantities reserved by active requests', () => {
  const requests = [{
    status: 'requested',
    contributions: [{ productId: 'tomato-a', quantity: 20 }],
  }];
  const listings = buildAssociatedListings(products, farmers, requests);
  const inventory = buildCombinedInventory(listings);
  const tomato = inventory.find((row) => row.cropKey === 'tomato');

  assert.equal(tomato.availableQuantity, 145);
  assert.equal(tomato.farmerCount, 2);
});

test('accepts a pooled contribution from distinct farmers within listing and buyer limits', () => {
  const listings = buildAssociatedListings(products, farmers);
  const result = validateProcurementContributions(requirement, [
    { productId: 'tomato-a', quantity: 60 },
    { productId: 'tomato-b', quantity: 60 },
  ], listings);

  assert.equal(result.valid, true);
  assert.equal(result.totalQuantity, 120);
  assert.equal(result.allocations.length, 2);
});

test('rejects duplicate listings, stock overages, and quantity above the buyer request', () => {
  const listings = buildAssociatedListings(products, farmers);
  const duplicate = validateProcurementContributions(requirement, [
    { productId: 'tomato-a', quantity: 20 },
    { productId: 'tomato-a', quantity: 20 },
  ], listings);
  assert.equal(duplicate.valid, false);
  assert.ok(duplicate.errors.some((error) => error.includes('more than once')));

  const duplicateFarmer = validateProcurementContributions(requirement, [
    { productId: 'tomato-a', quantity: 20 },
    { productId: 'tomato-a2', quantity: 10 },
    { productId: 'tomato-b', quantity: 20 },
  ], listings);
  assert.equal(duplicateFarmer.valid, false);
  assert.ok(duplicateFarmer.errors.some((error) => error.includes('can contribute only once')));

  const overStock = validateProcurementContributions(requirement, [
    { productId: 'tomato-a', quantity: 81 },
    { productId: 'tomato-b', quantity: 1 },
  ], listings);
  assert.equal(overStock.valid, false);
  assert.ok(overStock.errors.some((error) => error.includes('only 80 kg available')));

  const overRequirement = validateProcurementContributions(requirement, [
    { productId: 'tomato-a', quantity: 80 },
    { productId: 'tomato-b', quantity: 60 },
  ], listings);
  assert.equal(overRequirement.valid, false);
  assert.ok(overRequirement.errors.some((error) => error.includes('exceeds the buyer requirement')));
});

test('status transitions reject invalid moves and keep request records immutable', () => {
  const requests = [{ id: 'request-1', status: 'requested' }];
  const approved = transitionProcurementRequest(requests, 'request-1', 'approved');
  assert.equal(approved[0].status, 'approved');
  assert.equal(requests[0].status, 'requested');
  assert.throws(() => transitionProcurementRequest(approved, 'request-1', 'fulfilled'), /Cannot change/);
});
