const MOVING_AVERAGE_WINDOW = 4;
const EXPONENTIAL_ALPHA = 0.3;

function finiteValues(values) {
  return (Array.isArray(values) ? values : [])
    .map(Number)
    .filter(Number.isFinite);
}

function round(value, digits = 2) {
  if (!Number.isFinite(value)) return null;
  const scale = 10 ** digits;
  return Math.round((value + Number.EPSILON) * scale) / scale;
}

function movingAverage(values, windowSize = MOVING_AVERAGE_WINDOW) {
  const safe = finiteValues(values);
  if (!safe.length) return null;
  const size = Math.max(1, Math.min(Math.trunc(windowSize) || 1, safe.length));
  return safe.slice(-size).reduce((sum, value) => sum + value, 0) / size;
}

function exponentialLevel(values, alpha = EXPONENTIAL_ALPHA) {
  const safe = finiteValues(values);
  if (!safe.length) return null;
  const smoothing = Math.max(0, Math.min(1, Number(alpha) || EXPONENTIAL_ALPHA));
  let level = safe[0];
  for (let index = 1; index < safe.length; index += 1) {
    level = smoothing * safe[index] + (1 - smoothing) * level;
  }
  return level;
}

function linearRegression(values) {
  const safe = finiteValues(values);
  if (!safe.length) return null;
  const count = safe.length;
  const xMean = (count - 1) / 2;
  const yMean = safe.reduce((sum, value) => sum + value, 0) / count;
  let numerator = 0;
  let denominator = 0;
  safe.forEach((value, index) => {
    numerator += (index - xMean) * (value - yMean);
    denominator += (index - xMean) ** 2;
  });
  const slope = denominator === 0 ? 0 : numerator / denominator;
  return { slope, intercept: yMean - slope * xMean };
}

export function movingAverageForecast(values, horizon = 1, windowSize = MOVING_AVERAGE_WINDOW) {
  const safe = finiteValues(values);
  const periods = Math.max(1, Math.trunc(horizon) || 1);
  const working = [...safe];
  const forecasts = [];
  for (let period = 0; period < periods; period += 1) {
    const forecast = movingAverage(working, windowSize);
    forecasts.push(Math.max(0, forecast ?? 0));
    working.push(forecasts.at(-1));
  }
  return forecasts;
}

export function exponentialSmoothingForecast(values, horizon = 1, alpha = EXPONENTIAL_ALPHA) {
  const safe = finiteValues(values);
  const level = exponentialLevel(safe, alpha);
  const periods = Math.max(1, Math.trunc(horizon) || 1);
  return Array.from({ length: periods }, () => Math.max(0, level ?? 0));
}

export function linearRegressionForecast(values, horizon = 1) {
  const safe = finiteValues(values);
  const regression = linearRegression(safe);
  const periods = Math.max(1, Math.trunc(horizon) || 1);
  if (!regression) return Array(periods).fill(0);
  return Array.from({ length: periods }, (_, index) => (
    Math.max(0, regression.intercept + regression.slope * (safe.length + index))
  ));
}

function oneStepPrediction(model, history, index) {
  const prior = history.slice(0, index);
  if (model === 'Moving Average') return movingAverageForecast(prior, 1)[0];
  if (model === 'Exponential Smoothing') return exponentialSmoothingForecast(prior, 1)[0];
  return linearRegressionForecast(prior, 1)[0];
}

function evaluate(predictions, actuals) {
  const pairs = actuals.map((actual, index) => ({ actual, predicted: predictions[index] }))
    .filter((item) => Number.isFinite(item.actual) && Number.isFinite(item.predicted));
  if (!pairs.length) return { mae: null, mape: null, predictions: [] };
  const mae = pairs.reduce((sum, item) => sum + Math.abs(item.actual - item.predicted), 0) / pairs.length;
  const mapePairs = pairs.filter((item) => item.actual !== 0);
  const mape = mapePairs.length
    ? mapePairs.reduce((sum, item) => sum + Math.abs((item.actual - item.predicted) / item.actual), 0)
      / mapePairs.length * 100
    : null;
  return { mae, mape, predictions: pairs.map((item) => item.predicted) };
}

export function buildModelComparison(values, testRatio = 0.25) {
  const safe = finiteValues(values);
  if (safe.length < 5) {
    const models = ['Moving Average', 'Exponential Smoothing', 'Linear Regression'];
    return {
      trainSize: 0,
      testSize: 0,
      testRatio: 0,
      results: models.map((model) => ({
        model,
        mae: null,
        mape: null,
        predictions: [],
        testActuals: [],
        testDates: [],
      })),
      bestModel: null,
      bestResult: null,
      accuracy: null,
      insufficientData: true,
      observationCount: safe.length,
    };
  }
  const testSize = Math.max(1, Math.min(safe.length - 1, Math.round(safe.length * testRatio)));
  const trainSize = safe.length - testSize;
  const train = safe.slice(0, trainSize);
  const test = safe.slice(trainSize);
  const models = ['Moving Average', 'Exponential Smoothing', 'Linear Regression'];
  const results = models.map((model) => {
    const predictions = test.map((_, index) => oneStepPrediction(model, safe, trainSize + index));
    const metrics = evaluate(predictions, test);
    return {
      model,
      mae: round(metrics.mae),
      mape: round(metrics.mape),
      predictions: metrics.predictions,
      testActuals: test,
      testDates: test.map((_, index) => trainSize + index),
    };
  });
  const comparable = results.filter((result) => result.mape !== null);
  const best = [...comparable].sort((left, right) => (
    (left.mape ?? Infinity) - (right.mape ?? Infinity)
    || (left.mae ?? Infinity) - (right.mae ?? Infinity)
  ))[0];
  return {
    trainSize,
    testSize,
    testRatio: safe.length ? testSize / safe.length : 0,
    results,
    bestModel: best?.model ?? null,
    bestResult: best ?? null,
    accuracy: best?.mape === null || best?.mape === undefined ? null : round(Math.max(0, 100 - best.mape), 1),
    insufficientData: false,
    observationCount: safe.length,
  };
}

export function forecastWithBestModel(values, bestModel, horizon = 1) {
  const safe = finiteValues(values);
  if (bestModel === 'Exponential Smoothing') return exponentialSmoothingForecast(safe, horizon);
  if (bestModel === 'Linear Regression') return linearRegressionForecast(safe, horizon);
  return movingAverageForecast(safe, horizon);
}

function parseDate(record) {
  const date = String(record?.date || record?.week || '').trim();
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (dateMatch) return `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
  const weekMatch = /^(\d{4})-W(\d{2})$/i.exec(date);
  if (weekMatch) return `${weekMatch[1]}-W${weekMatch[2].toUpperCase()}`;
  return '';
}

export function getBestModelForecastForCrop(cropId, records, horizonDays = 7) {
  const rows = (Array.isArray(records) ? records : [])
    .filter((record) => record?.cropId === cropId)
    .map((record) => ({
      date: parseDate(record),
      demand: Number(record?.historicalDemand),
    }))
    .filter((record) => record.date && Number.isFinite(record.demand) && record.demand >= 0)
    .sort((left, right) => left.date.localeCompare(right.date));
  const byPeriod = new Map();
  rows.forEach((row) => {
    byPeriod.set(row.date, (byPeriod.get(row.date) ?? 0) + row.demand);
  });
  const values = [...byPeriod.values()];
  const comparison = buildModelComparison(values);
  const horizonWeeks = Math.max(1, Math.ceil(Number(horizonDays) / 7));
  const weeklyForecasts = forecastWithBestModel(values, comparison.bestModel, horizonWeeks);
  const weeklyDemand = weeklyForecasts[0] ?? null;
  return {
    ...comparison,
    weeklyDemand: round(weeklyDemand),
    predictedDemand: weeklyDemand === null ? null : round(weeklyDemand * (Number(horizonDays) / 7)),
    forecastSeries: weeklyForecasts.map((demand, index) => ({ week: index + 1, demand: round(demand) })),
    observationCount: values.length,
  };
}
