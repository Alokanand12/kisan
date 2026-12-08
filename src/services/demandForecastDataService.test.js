import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import {
  addCustomDemandRecord,
  deleteCustomDemandRecord,
  getDemandForecastSeedRecords,
  getCustomDemandRecords,
  initializeDemandForecastData,
  updateCustomDemandRecord,
  validateDemandRecord,
} from './demandForecastDataService.js';

const storage = new Map();
const localStorage = {
  getItem(key) {
    return storage.has(key) ? storage.get(key) : null;
  },
  setItem(key, value) {
    storage.set(key, value);
  },
  removeItem(key) {
    storage.delete(key);
  },
};

globalThis.window = { localStorage };

const validRecord = {
  cropId: 'crop-tomato',
  cropName: 'Tomato',
  marketLocation: 'Azadpur Mandi, Delhi',
  date: '2026-12-01',
  historicalDemand: 2500,
  availableQuantity: 3100,
  marketPrice: 40,
  season: 'Rabi',
};

beforeEach(() => storage.clear());
afterEach(() => storage.clear());

test('validates observation dates, crop/location, and non-negative demand values', () => {
  assert.equal(validateDemandRecord(validRecord), true);
  assert.equal(validateDemandRecord({ ...validRecord, cropId: '  ' }), false);
  assert.equal(validateDemandRecord({ ...validRecord, marketLocation: '  ' }), false);
  assert.equal(validateDemandRecord({ ...validRecord, date: '2026-02-30' }), false);
  assert.equal(validateDemandRecord({ ...validRecord, historicalDemand: -1 }), false);
  assert.equal(validateDemandRecord({ ...validRecord, historicalDemand: 'not a number' }), false);
  assert.equal(validateDemandRecord({ ...validRecord, date: '', week: '2026-W48' }), true);
  assert.equal(validateDemandRecord({ ...validRecord, date: '', week: '2026-W54' }), false);
});

test('adds, updates, and deletes custom records without changing sample records', () => {
  const initialized = initializeDemandForecastData();
  const seedIds = getDemandForecastSeedRecords().map((record) => record.id);
  const added = addCustomDemandRecord(validRecord);

  assert.equal(added.success, true);
  assert.equal(getCustomDemandRecords().length, 1);
  assert.deepEqual(getDemandForecastSeedRecords().map((record) => record.id), seedIds);

  const updated = updateCustomDemandRecord(added.record.id, {
    historicalDemand: 2800,
    marketLocation: 'Updated market',
  });
  assert.equal(updated.success, true);
  assert.equal(updated.record.historicalDemand, 2800);
  assert.equal(updated.record.marketLocation, 'Updated market');

  assert.deepEqual(deleteCustomDemandRecord(added.record.id), { success: true });
  assert.equal(getCustomDemandRecords().length, 0);
  assert.equal(getDemandForecastSeedRecords().length, initialized.seedRecords.length);
});

test('returns a visible save failure when localStorage cannot write', () => {
  const originalSetItem = localStorage.setItem;
  const originalConsoleError = console.error;
  localStorage.setItem = () => {
    throw new Error('Storage unavailable');
  };
  console.error = () => {};

  try {
    const result = addCustomDemandRecord(validRecord);
    assert.deepEqual(result, {
      success: false,
      error: 'Demand forecast data could not be saved.',
    });
  } finally {
    localStorage.setItem = originalSetItem;
    console.error = originalConsoleError;
  }
});
