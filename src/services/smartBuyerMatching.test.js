import assert from 'node:assert/strict';
import test from 'node:test';
import { getMatchBreakdown, getMatchingProducts } from './smartBuyerMatching.js';

const requirement = {
  crop: 'Tomato',
  quantity: 100,
  unit: 'kg',
  location: 'Nashik, Maharashtra',
  expectedPrice: 50,
  harvestBy: '2027-01-15',
};

test('scores crop, stock, location, price and harvest with a transparent 100-point scale', () => {
  const product = {
    name: 'Tomato',
    quantity: 120,
    unit: 'kg',
    location: 'Maharashtra',
    farmerVillage: 'Nashik',
    price: 45,
    harvestDate: '2026-12-20',
  };

  const match = getMatchBreakdown(product, requirement);
  assert.equal(match.score, 100);
  assert.equal(match.crop.score, 25);
  assert.equal(match.quantity.score, 25);
  assert.equal(match.location.score, 15);
  assert.equal(match.price.score, 20);
  assert.equal(match.harvest.score, 15);
});

test('reduces quantity points for partial stock and excludes different crops', () => {
  const partial = getMatchBreakdown({
    name: 'Tomato',
    quantity: 40,
    unit: 'kg',
    location: 'Punjab',
    price: 55,
    harvestDate: '2026-12-20',
  }, requirement);
  assert.equal(partial.quantity.score, 10);
  assert.equal(partial.location.score, 0);
  assert.equal(partial.price.score, 15);

  const results = getMatchingProducts([{ name: 'Onion', quantity: 200, unit: 'kg' }], requirement);
  assert.equal(results.length, 0);
});

test('does not score stock against a requirement expressed in a different unit', () => {
  const match = getMatchBreakdown({
    name: 'Banana',
    quantity: 100,
    unit: 'kg',
    price: 40,
    location: 'Tamil Nadu',
  }, { ...requirement, crop: 'Banana', unit: 'dozen' });

  assert.equal(match.quantity.score, 0);
  assert.equal(match.quantity.label, 'Unit mismatch (kg vs dozen)');
});

test('future harvest after the buyer deadline cannot earn harvest points', () => {
  const match = getMatchBreakdown({
    name: 'Tomato',
    quantity: 150,
    unit: 'kg',
    location: 'Nashik, Maharashtra',
    price: 45,
    harvestDate: '2027-02-01',
  }, requirement);

  assert.equal(match.harvest.score, 0);
});
