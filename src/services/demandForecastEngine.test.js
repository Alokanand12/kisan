import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import {
  addCustomDemandRecord,
  DEMAND_FORECAST_DATA_KEYS,
  initializeDemandForecastData,
} from './demandForecastDataService.js';
import { DEMAND_FORECAST_SEED_RECORDS } from '../data/demandForecastHistory.js';
import {
  calculateCropWiseForecasts,
  calculateDemandForecast,
  calculateMarketWiseForecasts,
  getDemandForecastForCrop,
} from './demandForecastEngine.js';
import { getFarmerRecommendations } from './ai/demandAnalysis.js';
import { buildForecastChartData } from '../utils/ai/forecastHelpers.js';

const storage = new Map();
globalThis.window = {
  localStorage: {
    getItem(key) {
      return storage.has(key) ? storage.get(key) : null;
    },
    setItem(key, value) {
      storage.set(key, value);
    },
    removeItem(key) {
      storage.delete(key);
    },
    clear() {
      storage.clear();
    },
  },
};

const TREND_RECORDS = [100, 120, 140, 160, 180].map((historicalDemand, index) => {
  const date = new Date(Date.UTC(2026, 0, 5 + index * 7)).toISOString().slice(0, 10);
  return {
    cropId: 'crop-test',
    cropName: 'Test crop',
    marketLocation: 'Test market',
    unit: 'kg',
    historicalDemand,
    date,
  };
});

beforeEach(() => storage.clear());
afterEach(() => storage.clear());

test('calculates moving average, growth, trend, and distinct 7/30-day totals', () => {
  const forecast7 = calculateDemandForecast(TREND_RECORDS, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-02',
  });
  const forecast30 = calculateDemandForecast(TREND_RECORDS, {
    cropId: 'crop-test',
    horizonDays: 30,
    asOfDate: '2026-02-02',
  });

  assert.equal(forecast7.averageHistoricalDemand, 140);
  assert.equal(forecast7.weightedMovingAverage, 160);
  assert.equal(forecast7.demandGrowthPercentage, 30.8);
  assert.equal(forecast7.demandTrend, 'increasing');
  assert.equal(forecast7.predictedDemand, 170);
  assert.equal(forecast30.predictedDemand, 869.39);
  assert.equal(forecast7.classification, 'High');
  assert.equal(forecast7.confidence.score, 85);
  assert.equal(forecast7.confidence.level, 'High');
  assert.equal(forecast7.explanation.movingAverageWeights.length, 4);
  assert.equal(forecast7.forecastDateRange.startDate, '2026-02-03');
  assert.equal(forecast7.forecastDateRange.endDate, '2026-02-09');
  assert.equal(forecast30.forecastDateRange.startDate, '2026-02-03');
  assert.equal(forecast30.forecastDateRange.endDate, '2026-03-04');
  assert.deepEqual(
    forecast30.forecastSeries.map(({ startDate, endDate }) => [startDate, endDate]),
    [
      ['2026-02-03', '2026-02-09'],
      ['2026-02-10', '2026-02-16'],
      ['2026-02-17', '2026-02-23'],
      ['2026-02-24', '2026-03-02'],
      ['2026-03-03', '2026-03-04'],
    ],
  );
});

test('marks observations up to seven days old as fresh', () => {
  const forecast = calculateDemandForecast(TREND_RECORDS, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-09',
  });

  assert.equal(forecast.latestObservationDate, '2026-02-02');
  assert.equal(forecast.observationAgeDays, 7);
  assert.equal(forecast.freshness.status, 'fresh');
  assert.equal(forecast.status, 'ok');
  assert.notEqual(forecast.predictedDemand, null);
});

test('uses the latest valid record date when multiple records share a week', () => {
  const records = [
    ...TREND_RECORDS,
    {
      ...TREND_RECORDS.at(-1),
      date: '2026-02-08',
      historicalDemand: 200,
    },
  ];
  const forecast = calculateDemandForecast(records, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-10',
  });

  assert.equal(forecast.latestObservationDate, '2026-02-08');
  assert.equal(forecast.observationAgeDays, 2);
  assert.equal(forecast.freshness.status, 'fresh');
  assert.equal(forecast.confidence.observationAgeDays, 2);
  assert.equal(forecast.forecastDateRange.startDate, '2026-02-11');
  assert.equal(forecast.forecastDateRange.endDate, '2026-02-17');
});

test('marks observations 8 to 30 days old as aging and forecasts only current future dates', () => {
  const forecast = calculateDemandForecast(TREND_RECORDS, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-10',
  });

  assert.equal(forecast.observationAgeDays, 8);
  assert.equal(forecast.freshness.status, 'aging');
  assert.equal(forecast.forecastDateRange.startDate, '2026-02-11');
  assert.equal(forecast.forecastDateRange.endDate, '2026-02-17');
  assert.notEqual(forecast.predictedDemand, null);
});

test('withholds forecasts when the latest observation is more than 30 days old', () => {
  const forecast = calculateDemandForecast(TREND_RECORDS, {
    cropId: 'crop-test',
    horizonDays: 30,
    asOfDate: '2026-03-05',
  });

  assert.equal(forecast.observationAgeDays, 31);
  assert.equal(forecast.freshness.status, 'stale');
  assert.equal(forecast.status, 'stale_data');
  assert.equal(forecast.forecastDateRange, null);
  assert.deepEqual(forecast.forecastSeries, []);
  assert.equal(forecast.predictedDemand, null);
  assert.equal(forecast.predictedWeeklyDemand, null);
  assert.equal(forecast.classification, 'Insufficient data');
});

test('filters by market and returns crop-wise and market-wise result sets', () => {
  const records = [
    ...TREND_RECORDS,
    ...TREND_RECORDS.map((record) => ({
      ...record,
      marketLocation: 'Other market',
      historicalDemand: record.historicalDemand * 2,
    })),
  ];
  const cropWise = calculateCropWiseForecasts(records, {
    horizonDays: 7,
    asOfDate: '2026-02-15',
  });
  const marketWise = calculateMarketWiseForecasts(records, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-15',
  });
  const allMarkets = calculateDemandForecast(records, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-15',
  });
  const filtered = calculateDemandForecast(records, {
    cropId: 'crop-test',
    marketLocation: 'Other market',
    horizonDays: 7,
    asOfDate: '2026-02-15',
  });

  assert.equal(cropWise.find((item) => item.cropId === 'crop-test').observationCount, 5);
  assert.equal(marketWise.length, 2);
  assert.equal(allMarkets.averageHistoricalDemand, 420);
  assert.equal(filtered.averageHistoricalDemand, 280);
  assert.equal(filtered.scope, 'market');
});

test('reads sample and user-created records through the existing data service', () => {
  const sampleCropRecords = DEMAND_FORECAST_SEED_RECORDS.filter(
    (record) => record.cropId === 'crop-tomato',
  );
  assert.equal(sampleCropRecords.length, 12);

  const added = addCustomDemandRecord({
    cropId: 'crop-tomato',
    cropName: 'Tomato',
    marketLocation: 'Azadpur Mandi, Delhi',
    historicalDemand: 4700,
    availableQuantity: 5000,
    marketPrice: 41,
    date: '2026-11-24',
    week: '2026-W48',
    season: 'Rabi',
  });
  assert.equal(added.success, true);

  const forecast = getDemandForecastForCrop('crop-tomato', {
    marketLocation: 'Azadpur Mandi, Delhi',
    horizonDays: 7,
    asOfDate: '2026-12-01',
  });
  assert.equal(forecast.observationCount, 13);
  assert.equal(forecast.explanation.movingAverageWeights.at(-1).demand, 4700);
});

test('excludes missing demand and reports completeness and insufficient history', () => {
  const records = [
    { ...TREND_RECORDS[0], historicalDemand: 100 },
    { ...TREND_RECORDS[1], historicalDemand: 200 },
    { ...TREND_RECORDS[2], historicalDemand: null },
  ];
  const forecast = calculateDemandForecast(records, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-01-12',
  });
  const insufficient = calculateDemandForecast(records.slice(2), {
    cropId: 'crop-test',
    horizonDays: 30,
    asOfDate: '2026-02-15',
  });

  assert.equal(forecast.observationCount, 2);
  assert.equal(forecast.excludedRecordCount, 1);
  assert.equal(forecast.confidence.completenessScore, 66.7);
  assert.equal(forecast.explanation.movingAverageWeights.length, 2);
  assert.equal(insufficient.status, 'insufficient_data');
  assert.equal(insufficient.predictedDemand, null);
  assert.equal(insufficient.classification, 'Insufficient data');
});

test('handles empty history and excludes invalid or future observations', () => {
  const empty = calculateDemandForecast([], {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-15',
  });
  assert.equal(empty.status, 'insufficient_data');
  assert.equal(empty.observationCount, 0);
  assert.equal(empty.predictedDemand, null);
  assert.equal(empty.confidence.level, 'Low');

  const records = [
    ...TREND_RECORDS.slice(0, 2),
    { ...TREND_RECORDS[2], date: 'not-a-date' },
    { ...TREND_RECORDS[3], historicalDemand: -10 },
    { ...TREND_RECORDS[4], date: '2026-03-01' },
  ];
  const forecast = calculateDemandForecast(records, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-01-12',
  });
  assert.equal(forecast.observationCount, 2);
  assert.equal(forecast.excludedRecordCount, 3);
  assert.equal(forecast.status, 'ok');
  assert.equal(Number.isFinite(forecast.predictedDemand), true);
});

test('initializes sample records once without replacing custom records', () => {
  const customRecord = {
    id: 'preserved-custom-record',
    cropId: 'crop-tomato',
    cropName: 'Tomato',
    marketLocation: 'Test market',
    historicalDemand: 100,
    availableQuantity: 120,
    marketPrice: 40,
    date: '2026-11-24',
    week: '2026-W48',
    season: 'Rabi',
  };
  assert.equal(addCustomDemandRecord(customRecord).success, true);

  const firstInitialization = initializeDemandForecastData();
  storage.set(
    DEMAND_FORECAST_DATA_KEYS.seedRecords,
    JSON.stringify([...firstInitialization.seedRecords, firstInitialization.seedRecords[0]]),
  );
  const secondInitialization = initializeDemandForecastData();
  const storedSeedRecords = JSON.parse(storage.get(DEMAND_FORECAST_DATA_KEYS.seedRecords));

  assert.equal(firstInitialization.seedRecords.length, DEMAND_FORECAST_SEED_RECORDS.length);
  assert.equal(secondInitialization.seedRecords.length, DEMAND_FORECAST_SEED_RECORDS.length);
  assert.equal(new Set(storedSeedRecords.map((record) => record.id)).size, storedSeedRecords.length);
  assert.equal(secondInitialization.customRecords[0].id, customRecord.id);
});

test('rejects unsupported horizon lengths', () => {
  assert.throws(
    () => calculateDemandForecast(TREND_RECORDS, {
      cropId: 'crop-test',
      horizonDays: 14,
      asOfDate: '2026-02-15',
    }),
    RangeError,
  );
});

test('builds a chart series that connects the latest observation to forecast points', () => {
  const forecast = calculateDemandForecast(TREND_RECORDS, {
    cropId: 'crop-test',
    horizonDays: 7,
    asOfDate: '2026-02-15',
  });
  const chartData = buildForecastChartData(forecast);

  assert.equal(chartData.length, 6);
  assert.equal(chartData[4].historicalDemand, 180);
  assert.equal(chartData[4].predictedDemand, 180);
  assert.equal(chartData[5].historicalDemand, null);
  assert.equal(chartData[5].predictedDemand, forecast.forecastSeries[0].demand);
  assert.deepEqual(buildForecastChartData(null), []);
});

test('provides cautious guidance when a valid forecast has low confidence', () => {
  const recommendations = getFarmerRecommendations({
    cropName: 'Test crop',
    demandTrend: 'increasing',
    classification: 'High',
    confidence: { score: 40 },
  });

  assert.equal(recommendations.length, 2);
  assert.equal(recommendations[0].tone, 'positive');
  assert.equal(recommendations[1].tone, 'caution');
});
