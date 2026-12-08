// Synthetic weekly demo observations; this dataset does not use live market data.
import { DEMAND_FORECAST_CROPS } from './ai/cropDemandData.js';
import { MARKET_DEMAND_RECORDS } from './ai/marketDemandData.js';

export const DEMAND_FORECAST_STORAGE_VERSION = 1;
export { DEMAND_FORECAST_CROPS };
export const DEMAND_FORECAST_SEED_RECORDS = MARKET_DEMAND_RECORDS;

export const DEMAND_FORECAST_DEFAULT_SETTINGS = {
  defaultTimeRange: '12m',
  defaultSeason: 'all',
  defaultCategory: 'all',
  showConfidenceIntervals: true,
  showSeasonalFactors: true,
};
