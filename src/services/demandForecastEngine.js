import { DEMAND_FORECAST_CROPS } from '../data/demandForecastHistory.js';
import {
  getAllDemandRecords,
  initializeDemandForecastData,
} from './demandForecastDataService.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const WEEK_IN_MS = 7 * DAY_IN_MS;
const MOVING_AVERAGE_WINDOW = 4;
const TREND_WINDOW_MAX = 3;
const MIN_OBSERVATIONS_FOR_FORECAST = 2;
const ALLOWED_HORIZONS = [7, 30];
const FRESH_DATA_MAX_AGE_DAYS = 7;
const AGING_DATA_MAX_AGE_DAYS = 30;

function getFreshnessStatus(ageInDays) {
  if (ageInDays === null) return 'unknown';
  if (ageInDays <= FRESH_DATA_MAX_AGE_DAYS) return 'fresh';
  if (ageInDays <= AGING_DATA_MAX_AGE_DAYS) return 'aging';
  return 'stale';
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseIsoDate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month, day);
  const parsed = new Date(timestamp);
  if (parsed.getUTCFullYear() !== year
    || parsed.getUTCMonth() !== month
    || parsed.getUTCDate() !== day) {
    return null;
  }
  return timestamp;
}

function parseIsoWeek(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-W(\d{2})$/i.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) return null;

  const januaryFourth = Date.UTC(year, 0, 4);
  const januaryFourthDay = new Date(januaryFourth).getUTCDay();
  const weekOneMonday = januaryFourth - ((januaryFourthDay + 6) % 7) * DAY_IN_MS;
  const timestamp = weekOneMonday + (week - 1) * WEEK_IN_MS;
  const weekThursday = new Date(timestamp + 3 * DAY_IN_MS);
  return weekThursday.getUTCFullYear() === year ? timestamp : null;
}

function getIsoWeekLabel(timestamp) {
  const date = new Date(timestamp);
  const dayOfWeek = (date.getUTCDay() + 6) % 7;
  const thursday = new Date(timestamp + (3 - dayOfWeek) * DAY_IN_MS);
  const isoYear = thursday.getUTCFullYear();
  const januaryFourth = Date.UTC(isoYear, 0, 4);
  const januaryFourthDay = new Date(januaryFourth).getUTCDay();
  const weekOneMonday = januaryFourth - ((januaryFourthDay + 6) % 7) * DAY_IN_MS;
  const weekNumber = Math.floor((timestamp - weekOneMonday) / WEEK_IN_MS) + 1;
  return `${isoYear}-W${String(weekNumber).padStart(2, '0')}`;
}

function getObservationDate(record) {
  const date = parseIsoDate(record.date);
  if (date !== null) return date;
  return parseIsoWeek(record.week) ?? parseIsoWeek(record.date);
}

function parseAsOfDate(value) {
  if (value === undefined) {
    const now = new Date();
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  }
  if (value instanceof Date && Number.isFinite(value.getTime())) {
    return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  }
  const timestamp = parseIsoDate(value);
  if (timestamp === null) {
    throw new TypeError('asOfDate must be a valid Date or YYYY-MM-DD string.');
  }
  return timestamp;
}

function parseDemand(value) {
  if ((typeof value !== 'number' && typeof value !== 'string')
    || String(value).trim() === '') {
    return null;
  }
  const demand = Number(value);
  return Number.isFinite(demand) && demand >= 0 ? demand : null;
}

function round(value, digits = 2) {
  const scale = 10 ** digits;
  return Math.round((value + Number.EPSILON) * scale) / scale;
}

function mean(observations) {
  if (observations.length === 0) return null;
  return observations.reduce((total, item) => total + item.demand, 0) / observations.length;
}

function formatDate(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function buildObservationSeries(records, cropId, marketLocation, asOfTimestamp) {
  const normalizedMarket = marketLocation?.trim().toLowerCase();
  const candidates = records.filter((record) => (
    record
    && record.cropId === cropId
    && (!normalizedMarket
      || (isNonEmptyString(record.marketLocation)
        && record.marketLocation.trim().toLowerCase() === normalizedMarket))
  ));
  const validRows = [];
  candidates.forEach((record) => {
    const timestamp = getObservationDate(record);
    const demand = parseDemand(record.historicalDemand);
    if (timestamp === null || timestamp > asOfTimestamp || demand === null) return;

    validRows.push({
      timestamp,
      date: formatDate(timestamp),
      week: parseIsoWeek(record.week) !== null
        ? record.week.trim().toUpperCase()
        : getIsoWeekLabel(timestamp),
      demand,
      marketLocation: isNonEmptyString(record.marketLocation)
        ? record.marketLocation.trim()
        : null,
      unit: isNonEmptyString(record.unit) ? record.unit.trim() : null,
      cropName: isNonEmptyString(record.cropName) ? record.cropName.trim() : null,
    });
  });

  const byWeek = new Map();
  validRows.forEach((row) => {
    const existing = byWeek.get(row.week);
    if (existing) {
      existing.demand += row.demand;
      existing.sourceRecordCount += 1;
      if (row.marketLocation) existing.marketLocations.add(row.marketLocation);
      if (row.timestamp < existing.timestamp) {
        existing.timestamp = row.timestamp;
        existing.date = row.date;
      }
    } else {
      byWeek.set(row.week, {
        timestamp: row.timestamp,
        date: row.date,
        week: row.week,
        demand: row.demand,
        sourceRecordCount: 1,
        marketLocations: new Set(row.marketLocation ? [row.marketLocation] : []),
      });
    }
  });

  const observations = [...byWeek.values()]
    .sort((left, right) => left.timestamp - right.timestamp)
    .map((item) => ({
      ...item,
      marketLocations: [...item.marketLocations].sort((a, b) => a.localeCompare(b)),
    }));
  const latestObservationTimestamp = validRows.reduce(
    (latest, row) => Math.max(latest, row.timestamp),
    null,
  );

  return {
    candidates,
    observations,
    latestObservationTimestamp,
    validRecordCount: validRows.length,
    excludedRecordCount: candidates.length - validRows.length,
  };
}

function getTrendSummary(observations) {
  if (observations.length < MIN_OBSERVATIONS_FOR_FORECAST) {
    return {
      growthPercentage: null,
      trend: 'insufficient_data',
      slopePerWeek: null,
      recentAverage: null,
      previousAverage: null,
      windowSize: 0,
      recentObservations: [],
      previousObservations: [],
    };
  }

  const windowSize = Math.min(TREND_WINDOW_MAX, Math.floor(observations.length / 2));
  const previousObservations = observations.slice(-2 * windowSize, -windowSize);
  const recentObservations = observations.slice(-windowSize);
  const previousAverage = mean(previousObservations);
  const recentAverage = mean(recentObservations);
  const change = recentAverage - previousAverage;
  const growthPercentage = previousAverage === 0
    ? null
    : (change / previousAverage) * 100;
  const previousCenter = previousObservations.reduce((sum, item) => sum + item.timestamp, 0)
    / previousObservations.length;
  const recentCenter = recentObservations.reduce((sum, item) => sum + item.timestamp, 0)
    / recentObservations.length;
  const elapsedWeeks = Math.max(1, (recentCenter - previousCenter) / WEEK_IN_MS);
  const tolerance = Math.max(previousAverage, recentAverage, 1) * 0.03;
  let trend = 'stable';
  if (change > tolerance) trend = 'increasing';
  if (change < -tolerance) trend = 'decreasing';

  return {
    growthPercentage,
    trend,
    slopePerWeek: change / elapsedWeeks,
    recentAverage,
    previousAverage,
    windowSize,
    recentObservations,
    previousObservations,
  };
}

function getConfidence(observationCount, latestTimestamp, completeness, asOfTimestamp) {
  const quantityScore = Math.min(1, observationCount / 8) * 100;
  const ageInDays = latestTimestamp === null
    ? null
    : Math.max(0, Math.floor((asOfTimestamp - latestTimestamp) / DAY_IN_MS));
  const recencyScore = ageInDays === null
    ? 0
    : ageInDays <= 7
      ? 100
      : Math.max(0, ((90 - ageInDays) / 83) * 100);
  const completenessScore = completeness * 100;
  const score = round(
    quantityScore * 0.4 + recencyScore * 0.3 + completenessScore * 0.3,
    1,
  );
  const level = score >= 80 ? 'High' : score >= 55 ? 'Medium' : 'Low';

  return {
    score,
    level,
    quantityScore: round(quantityScore, 1),
    recencyScore: round(recencyScore, 1),
    completenessScore: round(completenessScore, 1),
    observationAgeDays: ageInDays,
  };
}

function classifyDemand(predictedWeeklyDemand, averageHistoricalDemand) {
  if (predictedWeeklyDemand === null || averageHistoricalDemand === null) {
    return 'Insufficient data';
  }
  if (averageHistoricalDemand === 0) {
    return predictedWeeklyDemand > 0 ? 'High' : 'Low';
  }
  if (predictedWeeklyDemand >= averageHistoricalDemand * 1.1) return 'High';
  if (predictedWeeklyDemand <= averageHistoricalDemand * 0.9) return 'Low';
  return 'Medium';
}

function summarizeObservation(observation, weight = null, trendWindow = null) {
  return {
    date: observation.date,
    week: observation.week,
    demand: round(observation.demand),
    weight,
    trendWindow,
    sourceRecordCount: observation.sourceRecordCount,
    marketLocations: observation.marketLocations,
  };
}

function assertRecordsArray(records) {
  if (!Array.isArray(records)) {
    throw new TypeError('Demand forecast records must be an array.');
  }
}

function assertHorizon(horizonDays) {
  if (!ALLOWED_HORIZONS.includes(horizonDays)) {
    throw new RangeError('horizonDays must be 7 or 30.');
  }
}

export function calculateDemandForecast(records, options = {}) {
  assertRecordsArray(records);
  const {
    cropId,
    marketLocation,
    horizonDays = 7,
    asOfDate,
  } = options;
  if (!isNonEmptyString(cropId)) {
    throw new TypeError('cropId must be a non-empty string.');
  }
  if (marketLocation !== undefined && !isNonEmptyString(marketLocation)) {
    throw new TypeError('marketLocation must be a non-empty string when provided.');
  }
  assertHorizon(horizonDays);

  const asOfTimestamp = parseAsOfDate(asOfDate);
  const series = buildObservationSeries(
    records,
    cropId,
    marketLocation,
    asOfTimestamp,
  );
  const observations = series.observations;
  const observationCount = observations.length;
  const latestObservationTimestamp = series.latestObservationTimestamp;
  const latestObservationDate = latestObservationTimestamp === null
    ? null
    : formatDate(latestObservationTimestamp);
  const observationAgeDays = latestObservationTimestamp !== null
    ? Math.max(0, Math.floor((asOfTimestamp - latestObservationTimestamp) / DAY_IN_MS))
    : null;
  const freshnessStatus = getFreshnessStatus(observationAgeDays);
  const average = mean(observations);
  const movingWindow = observations.slice(-MOVING_AVERAGE_WINDOW);
  const movingWeights = movingWindow.map((_, index) => index + 1);
  const movingWeightTotal = movingWeights.reduce((sum, weight) => sum + weight, 0);
  const weightedMovingAverage = movingWindow.length
    ? movingWindow.reduce(
      (sum, item, index) => sum + item.demand * movingWeights[index],
      0,
    ) / movingWeightTotal
    : null;
  const trendSummary = getTrendSummary(observations);
  const forecastWeeks = horizonDays / 7;
  const canForecast = observationCount >= MIN_OBSERVATIONS_FOR_FORECAST
    && freshnessStatus !== 'stale';
  const forecastSeries = [];
  if (canForecast) {
    let elapsedDays = 0;
    while (elapsedDays < horizonDays) {
      const segmentDays = Math.min(7, horizonDays - elapsedDays);
      const gapWeeks = observationAgeDays / 7;
      const segmentCenterWeeks = gapWeeks + (elapsedDays + segmentDays / 2) / 7;
      const demand = Math.max(
        0,
        weightedMovingAverage + trendSummary.slopePerWeek * segmentCenterWeeks,
      );
      const startDate = formatDate(asOfTimestamp + (elapsedDays + 1) * DAY_IN_MS);
      const endDate = formatDate(asOfTimestamp + (elapsedDays + segmentDays) * DAY_IN_MS);
      forecastSeries.push({
        date: endDate,
        startDate,
        endDate,
        dayOffset: elapsedDays + segmentDays,
        days: segmentDays,
        demand,
      });
      elapsedDays += segmentDays;
    }
  }
  const predictedDemand = canForecast
    ? forecastSeries.reduce((total, item) => total + item.demand * item.days / 7, 0)
    : null;
  const predictedWeeklyDemand = predictedDemand === null
    ? null
    : predictedDemand / forecastWeeks;
  const completeness = series.candidates.length === 0
    ? 0
    : series.validRecordCount / series.candidates.length;
  const confidence = getConfidence(
    observationCount,
    latestObservationTimestamp,
    completeness,
    asOfTimestamp,
  );
  const sampleCrop = series.candidates.find(
    (record) => isNonEmptyString(record.cropName),
  );
  const crop = DEMAND_FORECAST_CROPS.find((item) => item.id === cropId);
  const cropName = isNonEmptyString(sampleCrop?.cropName)
    ? sampleCrop.cropName.trim()
    : crop?.name ?? cropId;
  const units = [...new Set(
    series.candidates
      .filter((record) => isNonEmptyString(record.unit))
      .map((record) => record.unit.trim()),
  )];
  const marketLocations = [...new Set(
    series.candidates
      .filter((record) => isNonEmptyString(record.marketLocation))
      .map((record) => record.marketLocation.trim()),
  )].sort((left, right) => left.localeCompare(right));
  const outputMarket = marketLocation?.trim() ?? null;
  const movingObservations = movingWindow.map((item, index) => (
    summarizeObservation(item, movingWeights[index], null)
  ));
  const trendObservations = [
    ...trendSummary.previousObservations.map((item) => summarizeObservation(item, null, 'previous')),
    ...trendSummary.recentObservations.map((item) => summarizeObservation(item, null, 'recent')),
  ];
  const excludedNote = series.excludedRecordCount > 0
    ? `${series.excludedRecordCount} matching record(s) had missing, invalid, or future demand dates/values and were excluded.`
    : null;
  const staleData = freshnessStatus === 'stale';
  const insufficient = !canForecast && !staleData;
  const forecastDateRange = canForecast
    ? {
      startDate: formatDate(asOfTimestamp + DAY_IN_MS),
      endDate: formatDate(asOfTimestamp + horizonDays * DAY_IN_MS),
    }
    : null;

  return {
    cropId,
    cropName: cropName || crop?.name || cropId,
    marketLocation: outputMarket,
    marketLocations,
    unit: units.length === 1 ? units[0] : units.length > 1 ? 'mixed' : null,
    scope: outputMarket ? 'market' : 'crop',
    horizonDays,
    asOfDate: formatDate(asOfTimestamp),
    latestObservationDate,
    observationAgeDays,
    freshness: {
      status: freshnessStatus,
      ageDays: observationAgeDays,
      latestObservationDate,
      freshThroughDays: FRESH_DATA_MAX_AGE_DAYS,
      agingThroughDays: AGING_DATA_MAX_AGE_DAYS,
    },
    forecastDateRange,
    status: staleData ? 'stale_data' : insufficient ? 'insufficient_data' : 'ok',
    observationCount,
    inputRecordCount: series.candidates.length,
    excludedRecordCount: series.excludedRecordCount,
    historicalObservations: observations.map((item) => summarizeObservation(item)),
    forecastSeries: forecastSeries.map((item) => ({
      ...item,
      demand: round(item.demand),
    })),
    averageHistoricalDemand: average === null ? null : round(average),
    weightedMovingAverage: weightedMovingAverage === null
      ? null
      : round(weightedMovingAverage),
    demandGrowthPercentage: trendSummary.growthPercentage === null
      ? null
      : round(trendSummary.growthPercentage, 1),
    demandTrend: trendSummary.trend,
    trendSlopePerWeek: trendSummary.slopePerWeek === null
      ? null
      : round(trendSummary.slopePerWeek),
    predictedWeeklyDemand: predictedWeeklyDemand === null
      ? null
      : round(predictedWeeklyDemand),
    predictedDemand: predictedDemand === null ? null : round(predictedDemand),
    classification: classifyDemand(predictedWeeklyDemand, average),
    confidence,
    explanation: {
      method: 'A weighted moving average over up to four observations, adjusted by the recent linear trend; demand is scaled by forecast weeks.',
      forecastFormula: 'Each future weekly rate = max(0, weightedMovingAverage + trendSlopePerWeek × (observationAgeDays ÷ 7 + futureSegmentCenterWeeks)); predictedDemand = sum of each weekly rate × segment days ÷ 7.',
      trendMethod: 'Compare the latest one to three observations with the preceding equally sized window; divide their average change by the elapsed weeks.',
      classificationMethod: 'Compare forecast average weekly demand with the historical average: High is at least 110%, Low is at most 90%, otherwise Medium.',
      summary: staleData
        ? `No forecast is shown because the latest valid observation is ${observationAgeDays} days old; observations older than ${AGING_DATA_MAX_AGE_DAYS} days are stale.`
        : insufficient
        ? `At least ${MIN_OBSERVATIONS_FOR_FORECAST} valid weekly observations are required; ${observationCount} were available.`
        : `The forecast uses ${movingWindow.length} recent observation(s) for its weighted average and ${trendObservations.length} observation(s) for trend comparison. Forecast dates begin after ${formatDate(asOfTimestamp)}; the trend projection includes the ${observationAgeDays}-day observation gap.`,
      forecastWeeks: round(forecastWeeks, 3),
      movingAverageWeights: movingObservations,
      trendComparison: {
        windowSize: trendSummary.windowSize,
        previousAverage: trendSummary.previousAverage === null
          ? null
          : round(trendSummary.previousAverage),
        recentAverage: trendSummary.recentAverage === null
          ? null
          : round(trendSummary.recentAverage),
        observations: trendObservations,
      },
      excludedRecordNote: excludedNote,
      confidenceMethod: '40% observation quantity, 30% recency, and 30% valid-record completeness.',
      freshnessMethod: `Fresh through ${FRESH_DATA_MAX_AGE_DAYS} days, aging through ${AGING_DATA_MAX_AGE_DAYS} days, and stale after ${AGING_DATA_MAX_AGE_DAYS} days. Aging estimates are directional only; stale forecasts are withheld.`,
      confidenceScoring: {
        quantity: 'Valid weekly observations divided by 8, capped at 100%.',
        recency: '100% through 7 days old, declining linearly to 0% at 90 days.',
        completeness: 'Valid dated demand records divided by matching candidate records.',
      },
    },
  };
}

export function calculateCropWiseForecasts(records, options = {}) {
  assertRecordsArray(records);
  const cropIds = new Set(DEMAND_FORECAST_CROPS.map((crop) => crop.id));
  records.forEach((record) => {
    if (isNonEmptyString(record?.cropId)) cropIds.add(record.cropId.trim());
  });

  return [...cropIds].map((cropId) => calculateDemandForecast(records, {
    ...options,
    cropId,
  }));
}

export function calculateMarketWiseForecasts(records, options = {}) {
  assertRecordsArray(records);
  const { cropId, ...forecastOptions } = options;
  if (!isNonEmptyString(cropId)) {
    throw new TypeError('cropId must be provided for market-wise forecasts.');
  }

  const marketLocations = [...new Set(
    records
      .filter((record) => record?.cropId === cropId && isNonEmptyString(record.marketLocation))
      .map((record) => record.marketLocation.trim()),
  )].sort((left, right) => left.localeCompare(right));

  return marketLocations.map((marketLocation) => calculateDemandForecast(records, {
    ...forecastOptions,
    cropId,
    marketLocation,
  }));
}

function getInitializedDemandRecords() {
  initializeDemandForecastData();
  return getAllDemandRecords();
}

export function getDemandForecastForCrop(cropId, options = {}) {
  return calculateDemandForecast(getInitializedDemandRecords(), {
    ...options,
    cropId,
  });
}

export function getDemandForecastsByCrop(options = {}) {
  return calculateCropWiseForecasts(getInitializedDemandRecords(), options);
}

export function getDemandForecastsByMarket(cropId, options = {}) {
  return calculateMarketWiseForecasts(getInitializedDemandRecords(), {
    ...options,
    cropId,
  });
}
