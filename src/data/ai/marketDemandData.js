// Synthetic weekly observations for the demo forecast; these are not live market data.
import { DEMAND_FORECAST_CROPS } from './cropDemandData.js';

const SAMPLE_WEEKS = [
  { date: '2026-09-01', week: '2026-W36', season: 'Kharif' },
  { date: '2026-09-08', week: '2026-W37', season: 'Kharif' },
  { date: '2026-09-15', week: '2026-W38', season: 'Kharif' },
  { date: '2026-09-22', week: '2026-W39', season: 'Kharif' },
  { date: '2026-09-29', week: '2026-W40', season: 'Kharif' },
  { date: '2026-10-06', week: '2026-W41', season: 'Kharif' },
  { date: '2026-10-13', week: '2026-W42', season: 'Kharif' },
  { date: '2026-10-20', week: '2026-W43', season: 'Kharif' },
  { date: '2026-10-27', week: '2026-W44', season: 'Kharif' },
  { date: '2026-11-03', week: '2026-W45', season: 'Rabi' },
  { date: '2026-11-10', week: '2026-W46', season: 'Rabi' },
  { date: '2026-11-17', week: '2026-W47', season: 'Rabi' },
];

const CROP_SAMPLE_DATA = {
  'crop-tomato': {
    demand: [3200, 3350, 3480, 3620, 3790, 3910, 4050, 4230, 4400, 4160, 3980, 3850],
    available: [4100, 4250, 4380, 4490, 4570, 4610, 4780, 4920, 5010, 4660, 4320, 4190],
    price: [38, 36, 35, 34, 33, 35, 37, 40, 42, 39, 37, 36],
  },
  'crop-potato': {
    demand: [5200, 5100, 4980, 4860, 4750, 4680, 4620, 4550, 4490, 4710, 4920, 5150],
    available: [7000, 6900, 6820, 6740, 6680, 6600, 6550, 6480, 6420, 6500, 6780, 7050],
    price: [24, 24, 23, 23, 22, 22, 23, 24, 24, 25, 26, 27],
  },
  'crop-onion': {
    demand: [6100, 6250, 6380, 6510, 6680, 6820, 6970, 7120, 7280, 7450, 7600, 7780],
    available: [8200, 8300, 8450, 8500, 8620, 8700, 8820, 8950, 9010, 9130, 9280, 9400],
    price: [31, 30, 29, 30, 32, 33, 35, 36, 38, 40, 39, 37],
  },
  'crop-wheat': {
    demand: [8400, 8550, 8700, 8880, 9020, 9180, 9350, 9510, 9680, 9890, 10120, 10340],
    available: [11200, 11450, 11680, 11920, 12150, 12380, 12620, 12850, 13020, 13200, 13450, 13700],
    price: [24, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29],
  },
  'crop-rice': {
    demand: [7600, 7750, 7900, 8050, 8210, 8390, 8520, 8680, 8840, 9010, 9180, 9360],
    available: [9800, 9950, 10100, 10280, 10420, 10650, 10820, 11000, 11220, 11450, 11680, 11920],
    price: [38, 38, 39, 39, 40, 40, 41, 42, 42, 43, 43, 44],
  },
  'crop-soybean': {
    demand: [2900, 3020, 3150, 3280, 3410, 3550, 3690, 3820, 3970, 4100, 4250, 4380],
    available: [3600, 3720, 3850, 3980, 4110, 4250, 4380, 4520, 4650, 4780, 4920, 5050],
    price: [47, 48, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57],
  },
  'crop-maize': {
    demand: [4800, 4920, 5050, 5180, 5320, 5460, 5590, 5730, 5870, 6010, 6150, 6300],
    available: [6200, 6350, 6480, 6620, 6750, 6900, 7040, 7180, 7320, 7460, 7600, 7750],
    price: [22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 28],
  },
};

export const MARKET_DEMAND_RECORDS = DEMAND_FORECAST_CROPS.flatMap((crop) => {
  const sample = CROP_SAMPLE_DATA[crop.id];
  return SAMPLE_WEEKS.map((week, index) => ({
    id: `seed-${crop.id}-${week.week}`,
    cropId: crop.id,
    cropName: crop.name,
    category: crop.category,
    unit: crop.unit,
    marketLocation: crop.defaultLocation,
    historicalDemand: sample.demand[index],
    availableQuantity: sample.available[index],
    marketPrice: sample.price[index],
    marketPriceUnit: 'kg',
    date: week.date,
    week: week.week,
    season: week.season,
    isSeed: true,
  }));
});
