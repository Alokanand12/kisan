import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildMarketCropAnalysis,
  calculateFarmerEarnings,
  getCropIdForProduct,
} from './marketIntelligence.js';

const crops = [
  { id: 'crop-tomato', name: 'Tomato', unit: 'kg', defaultLocation: 'Sample mandi' },
  { id: 'crop-wheat', name: 'Wheat', unit: 'quintal', defaultLocation: 'Sample mandi' },
  { id: 'crop-maize', name: 'Maize', unit: 'quintal', defaultLocation: 'Sample mandi' },
];

test('builds price and demand trends from sample records and converts kilogram references', () => {
  const analysis = buildMarketCropAnalysis({
    crops,
    marketRecords: [
      {
        cropId: 'crop-wheat',
        date: '2026-01-01',
        historicalDemand: 10,
        marketPrice: 20,
        marketPriceUnit: 'kg',
      },
      {
        cropId: 'crop-wheat',
        date: '2026-01-08',
        historicalDemand: 20,
        marketPrice: 22,
        marketPriceUnit: 'kg',
      },
    ],
    catalogProducts: [{ name: 'Wheat', unit: 'kg', pricePerUnit: 30 }],
  });
  const wheat = analysis.find((item) => item.id === 'crop-wheat');

  assert.equal(wheat.directBuyerReferencePrice, 3000);
  assert.equal(wheat.latestMandiPrice, 2200);
  assert.equal(wheat.priceTrend.direction, 'increasing');
  assert.equal(wheat.demandTrend.direction, 'increasing');
  assert.equal(wheat.referenceSource, 'sample_catalog');
});

test('maps sample corn names to maize without matching sweet corn as grain maize', () => {
  assert.equal(getCropIdForProduct({ name: 'Corn', variety: 'Makka' }, crops), 'crop-maize');
  assert.equal(getCropIdForProduct({ name: 'Corn', variety: 'Sweet Corn' }, crops), null);
});

test('breaks down gross revenue, shared costs, net earnings, and opportunity', () => {
  const result = calculateFarmerEarnings({
    quantity: 100,
    mandiPrice: 30,
    directBuyerPrice: 40,
    productionCost: 500,
    mandiTransportationCost: 200,
    mandiPackagingCost: 100,
    directBuyerTransportationCost: 300,
    directBuyerPackagingCost: 150,
  });

  assert.equal(result.mandi.totalCosts, 800);
  assert.equal(result.directBuyer.totalCosts, 950);
  assert.equal(result.mandi.grossEarnings, 3000);
  assert.equal(result.mandi.netEarnings, 2200);
  assert.equal(result.directBuyer.grossEarnings, 4000);
  assert.equal(result.directBuyer.netEarnings, 3050);
  assert.equal(result.directBuyerNetAdvantage, 850);
  assert.equal(result.mandi.breakEvenPrice, 8);
  assert.equal(result.directBuyer.breakEvenPrice, 9.5);
  assert.throws(() => calculateFarmerEarnings({
    quantity: -1,
    mandiPrice: 30,
    directBuyerPrice: 40,
    productionCost: 0,
    mandiTransportationCost: 0,
    mandiPackagingCost: 0,
    directBuyerTransportationCost: 0,
    directBuyerPackagingCost: 0,
  }), RangeError);
});
