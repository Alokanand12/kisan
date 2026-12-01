/**
 * Simulated Demand Forecasting Utility
 *
 * This is a DEMO implementation with simulated predictions for KisanSetu.
 * All predictions are clearly labeled as "Simulated Demo Predictions" and NOT real AI/ML.
 *
 * Uses existing product data, order history, and seasonal patterns to generate
 * realistic-looking demand forecasts for Indian agricultural products.
 */

import products from '../data/products';

/**
 * Indian agricultural seasons mapping
 */
export const INDIAN_SEASONS = {
  kharif: { name: 'Kharif (Monsoon)', months: [6, 7, 8, 9, 10], label: 'Kharif' },
  rabi: { name: 'Rabi (Winter)', months: [11, 12, 1, 2, 3], label: 'Rabi' },
  zaid: { name: 'Zaid (Summer)', months: [4, 5], label: 'Zaid' },
};

function resolveProduct(productOrId) {
  if (productOrId && typeof productOrId === 'object') return productOrId;
  return products.find((product) => product.id === productOrId);
}

function sampleValue(seed) {
  let hash = 2166136261;
  for (const character of String(seed)) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

/**
 * Category-specific seasonal demand multipliers
 */
const SEASONAL_MULTIPLIERS = {
  Vegetables: {
    kharif: 1.3,  // High demand during monsoon
    rabi: 1.1,    // Moderate demand
    zaid: 0.8,    // Lower demand in summer
  },
  Fruits: {
    kharif: 1.2,  // Mangoes, etc.
    rabi: 1.0,    // Citrus season
    zaid: 1.4,    // Summer fruits peak
  },
  Grains: {
    kharif: 1.4,  // Rice, maize harvest
    rabi: 1.3,    // Wheat harvest
    zaid: 0.6,    // Low activity
  },
  Pulses: {
    kharif: 1.2,  // Kharif pulses
    rabi: 1.3,    // Rabi pulses (chana, etc.)
    zaid: 0.7,    // Low activity
  },
  Spices: {
    kharif: 1.1,
    rabi: 1.2,    // Spice harvest season
    zaid: 1.0,
  },
  Dairy: {
    kharif: 1.0,
    rabi: 1.1,    // Higher milk production
    zaid: 0.9,    // Summer heat reduces yield
  },
};

/**
 * Festival demand boosts (Indian festivals)
 */
export const FESTIVAL_BOOSTS = [
  { name: 'Diwali', month: 10, dayRange: [15, 30], multiplier: 1.5, categories: ['Fruits', 'Spices', 'Dairy', 'Vegetables'] },
  { name: 'Holi', month: 3, dayRange: [1, 15], multiplier: 1.3, categories: ['Fruits', 'Vegetables', 'Dairy'] },
  { name: 'Eid', month: 4, dayRange: [1, 10], multiplier: 1.4, categories: ['Fruits', 'Spices', 'Grains'] },
  { name: 'Christmas', month: 12, dayRange: [20, 31], multiplier: 1.2, categories: ['Fruits', 'Dairy', 'Vegetables'] },
  { name: 'Navratri', month: 9, dayRange: [1, 15], multiplier: 1.3, categories: ['Fruits', 'Vegetables', 'Dairy'] },
  { name: 'Pongal/Makar Sankranti', month: 1, dayRange: [10, 20], multiplier: 1.25, categories: ['Grains', 'Pulses', 'Dairy'] },
  { name: 'Baisakhi', month: 4, dayRange: [10, 15], multiplier: 1.2, categories: ['Grains', 'Pulses'] },
  { name: 'Onam', month: 8, dayRange: [15, 30], multiplier: 1.3, categories: ['Vegetables', 'Fruits', 'Spices'] },
];

export function getFestivalBoostForMonth(category, month) {
  const festival = FESTIVAL_BOOSTS.find((item) => (
    item.month === month && item.categories.includes(category)
  ));
  return festival
    ? { multiplier: festival.multiplier, festival: festival.name }
    : { multiplier: 1.0, festival: null };
}

/**
 * Get current season based on month
 */
export function getCurrentSeason(month = new Date().getMonth() + 1) {
  for (const [key, season] of Object.entries(INDIAN_SEASONS)) {
    if (season.months.includes(month)) {
      return { key, ...season };
    }
  }
  return { key: 'zaid', ...INDIAN_SEASONS.zaid };
}

/**
 * Get seasonal multiplier for a category
 */
export function getSeasonalMultiplier(category, seasonKey) {
  return SEASONAL_MULTIPLIERS[category]?.[seasonKey] || 1.0;
}

/**
 * Check if current date falls within a festival period
 */
export function getFestivalBoost(category, date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  for (const festival of FESTIVAL_BOOSTS) {
    if (festival.month === month &&
        day >= festival.dayRange[0] &&
        day <= festival.dayRange[1] &&
        festival.categories.includes(category)) {
      return { multiplier: festival.multiplier, festival: festival.name };
    }
  }
  return { multiplier: 1.0, festival: null };
}

/**
 * Generate simulated historical demand data (last 12 months)
 * Returns array of { month, demand, orders, revenue }
 */
export function generateHistoricalDemand(productId, months = 12) {
  const product = resolveProduct(productId);
  if (!product) return [];

  const category = product.category;
  const parsedPrice = Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0);
  const basePrice = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;
  const productKey = product.id || product.name;
  const baseDemand = Math.max(10, Math.floor(basePrice * 0.5 + sampleValue(`${productKey}:base-demand`) * 50));
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const history = [];

  for (let i = months - 1; i >= 0; i--) {
    const monthIndex = (currentMonth - i + 12) % 12;
    const year = currentYear - (currentMonth - i < 0 ? 1 : 0);
    const month = monthIndex + 1;

    const season = getCurrentSeason(month);
    const seasonalMult = getSeasonalMultiplier(category, season.key);
    const festivalBoost = getFestivalBoostForMonth(category, month);

    // Add some randomness
    const sampleKey = `${productKey}:${year}-${month}`;
    const noise = 0.7 + sampleValue(`${sampleKey}:demand`) * 0.6;
    const trend = 1 + (months - i) * 0.02; // Slight upward trend

    const demand = Math.round(baseDemand * seasonalMult * festivalBoost.multiplier * noise * trend);
    const orders = Math.round(demand * (0.8 + sampleValue(`${sampleKey}:orders`) * 0.4));
    const revenue = Math.round(demand * basePrice * (0.9 + sampleValue(`${sampleKey}:revenue`) * 0.2));

    history.push({
      month: `${year}-${month.toString().padStart(2, '0')}`,
      monthName: new Date(year, monthIndex).toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
      demand,
      orders,
      revenue,
      season: season.label,
      seasonKey: season.key,
      festival: festivalBoost.festival,
    });
  }

  return history;
}

/**
 * Generate demand forecast for next N months
 * Returns array of forecast objects with confidence intervals
 */
export function generateDemandForecast(productId, forecastMonths = 6) {
  const product = resolveProduct(productId);
  if (!product) return [];

  const category = product.category;
  const parsedPrice = Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0);
  const basePrice = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;
  const history = generateHistoricalDemand(product, 12);
  if (history.length === 0) return [];
  const avgDemand = history.reduce((sum, h) => sum + h.demand, 0) / history.length;
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const forecast = [];
  let previousDemand = avgDemand;

  for (let i = 1; i <= forecastMonths; i++) {
    const monthIndex = (currentMonth + i) % 12;
    const year = currentYear + (currentMonth + i >= 12 ? 1 : 0);
    const month = monthIndex + 1;

    const season = getCurrentSeason(month);
    const seasonalMult = getSeasonalMultiplier(category, season.key);
    const festivalBoost = getFestivalBoostForMonth(category, month);

    // Base forecast with seasonal adjustment
    const baseForecast = avgDemand * seasonalMult * festivalBoost.multiplier;

    // Add trend component
    const trendFactor = 1 + i * 0.015;

    // Confidence decreases further into future
    const confidenceBase = 0.85 - (i - 1) * 0.05;
    const confidence = Math.max(0.45, confidenceBase);

    // Calculate confidence interval (±%)
    const intervalPct = Math.round((1 - confidence) * 100);
    const lowerBound = Math.round(baseForecast * trendFactor * (1 - intervalPct / 100));
    const upperBound = Math.round(baseForecast * trendFactor * (1 + intervalPct / 100));
    const predicted = Math.round(baseForecast * trendFactor);
    const changePct = previousDemand > 0
      ? Math.round(((predicted - previousDemand) / previousDemand) * 1000) / 10
      : 0;

    // Generate key drivers
    const drivers = [];
    if (seasonalMult > 1.1) drivers.push(`${season.name} season`);
    if (festivalBoost.festival) drivers.push(`${festivalBoost.festival} festival`);
    if (drivers.length === 0) drivers.push('Baseline demand');

    forecast.push({
      month: `${year}-${month.toString().padStart(2, '0')}`,
      monthName: new Date(year, monthIndex).toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
      predictedDemand: predicted,
      changePct,
      trend: changePct > 3 ? 'rising' : changePct < -3 ? 'falling' : 'stable',
      lowerBound,
      upperBound,
      confidence: Math.round(confidence * 100),
      season: season.label,
      seasonKey: season.key,
      festival: festivalBoost.festival,
      drivers,
      // Simulated metrics
      predictedOrders: Math.round(predicted * 0.85),
      predictedRevenue: Math.round(predicted * basePrice * 1.05),
      recommendedStock: Math.round(predicted * 1.2), // 20% buffer
    });
    previousDemand = predicted;
  }

  return forecast;
}

/**
 * Get category-level forecast summary
 */
export function getCategoryForecastSummary(category, forecastMonths = 6) {
  const categoryProducts = products.filter(p => p.category === category);
  const forecasts = categoryProducts.map(p => generateDemandForecast(p.id, forecastMonths));

  // Aggregate by month
  const summary = [];
  for (let i = 0; i < forecastMonths; i++) {
    const monthForecasts = forecasts.map(f => f[i]).filter(Boolean);
    if (monthForecasts.length === 0) continue;

    const totalPredicted = monthForecasts.reduce((sum, f) => sum + f.predictedDemand, 0);
    const totalRevenue = monthForecasts.reduce((sum, f) => sum + f.predictedRevenue, 0);
    const avgConfidence = monthForecasts.reduce((sum, f) => sum + f.confidence, 0) / monthForecasts.length;

    summary.push({
      month: monthForecasts[0].month,
      monthName: monthForecasts[0].monthName,
      totalPredictedDemand: totalPredicted,
      totalPredictedRevenue: totalRevenue,
      averageConfidence: Math.round(avgConfidence),
      productCount: monthForecasts.length,
      season: monthForecasts[0].season,
      festival: monthForecasts[0].festival,
    });
  }

  return summary;
}

/**
 * Get top products by predicted demand growth
 */
export function getTopGrowthProducts(category = null, limit = 10) {
  let categoryProducts = products;
  if (category) {
    categoryProducts = products.filter(p => p.category === category);
  }

  const growthData = categoryProducts.map(product => {
    const forecast = generateDemandForecast(product, 3);
    const currentDemand = forecast[0]?.predictedDemand || 0;
    const futureDemand = forecast[2]?.predictedDemand || currentDemand;
    const growthPct = currentDemand > 0 ? ((futureDemand - currentDemand) / currentDemand) * 100 : 0;

    return {
      productId: product.id,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      currentDemand,
      futureDemand,
      growthPercentage: Math.round(growthPct * 10) / 10,
      basePrice: product.basePrice,
      unit: product.unit,
    };
  });

  return growthData
    .sort((a, b) => b.growthPercentage - a.growthPercentage)
    .slice(0, limit);
}

/**
 * Generate farmer-specific insights
 */
export function generateFarmerInsights(farmerId, farmerProducts) {
  const insights = [];
  let insightCounter = 0;

  farmerProducts.forEach(product => {
    const forecast = generateDemandForecast(product, 3);
    const currentDemand = forecast[0]?.predictedDemand || 0;
    const nextMonthDemand = forecast[1]?.predictedDemand || 0;
    const growth = currentDemand > 0 ? ((nextMonthDemand - currentDemand) / currentDemand) * 100 : 0;

    if (growth > 20) {
      insights.push({
        id: `insight-${farmerId}-${product.id}-${insightCounter++}`,
        type: 'opportunity',
        priority: 'high',
        productId: product.id,
        productName: product.name,
        message: `Demand for ${product.name} (${product.variety}) is predicted to grow by ${Math.round(growth)}% next month. Consider increasing production.`,
        action: 'Increase planting/supply',
        predictedGrowth: Math.round(growth),
      });
    } else if (growth < -15) {
      insights.push({
        id: `insight-${farmerId}-${product.id}-${insightCounter++}`,
        type: 'warning',
        priority: 'high',
        productId: product.id,
        productName: product.name,
        message: `Demand for ${product.name} (${product.variety}) may decline by ${Math.round(Math.abs(growth))}% next month. Consider reducing supply or diversifying.`,
        action: 'Reduce supply or diversify',
        predictedGrowth: Math.round(growth),
      });
    } else if (forecast[0]?.festival) {
      insights.push({
        id: `insight-${farmerId}-${product.id}-${insightCounter++}`,
        type: 'seasonal',
        priority: 'medium',
        productId: product.id,
        productName: product.name,
        message: `${forecast[0].festival} festival approaching - ${product.name} demand typically increases ${Math.round((forecast[0].festival === 'Diwali' ? 50 : 30))}% during this period.`,
        action: 'Prepare extra stock',
        predictedGrowth: Math.round((forecast[0].festival === 'Diwali' ? 50 : 30)),
      });
    }
  });

  return insights.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}

/**
 * Generate demand forecast for multiple products (platform/admin view)
 */
export function generateFarmerDemandForecast(farmerId, products = [], options = {}) {
  const { timeRange = '6m', category = 'all', season = 'all' } = options;

  let filteredProducts = Array.isArray(products) ? products : [];
  if (category !== 'all') {
    filteredProducts = filteredProducts.filter(p => p.category === category);
  }

  const monthsMap = { '1m': 1, '3m': 3, '6m': 6, '12m': 12, all: 12 };
  const months = monthsMap[timeRange] || 6;

  return filteredProducts.map(product => {
    const forecast = generateDemandForecast(product, months)
      .filter((entry) => season === 'all' || entry.seasonKey === season);
    const historical = generateHistoricalDemand(product, months)
      .filter((entry) => season === 'all' || entry.seasonKey === season);
    const currentSeason = getCurrentSeason();
    const seasonalMultiplier = getSeasonalMultiplier(product.category, currentSeason.key);
    const festivalBoost = getFestivalBoost(product.category);
    const totalPredictedDemand = forecast.reduce((sum, month) => sum + month.predictedDemand, 0);
    const avgMonthlyDemand = forecast.length
      ? Math.round(totalPredictedDemand / forecast.length)
      : 0;
    const firstForecast = forecast[0]?.predictedDemand;
    const lastForecast = forecast[forecast.length - 1]?.predictedDemand;
    const growthRate = forecast.length > 1 && firstForecast > 0
      ? ((lastForecast - firstForecast) / firstForecast) * 100
      : 0;

    return {
      productId: product.id,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      unit: product.unit,
      basePrice: Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0),
      currentStock: Number.isFinite(Number(product.currentStock))
        ? Number(product.currentStock)
        : 0,
      historicalDemand: historical,
      forecast,
      seasonalMultiplier,
      festivalBoost,
      currentSeason: currentSeason.label,
      totalPredictedDemand,
      avgMonthlyDemand,
      growthRate: Number.isFinite(growthRate) ? growthRate : 0,
      trend: growthRate > 2 ? 'rising' : growthRate < -2 ? 'falling' : 'stable',
      forecastSummary: { nextMonth: forecast[0]?.predictedDemand ?? null },
    };
  });
}

/**
 * Generate price trend analysis for products
 */
export function generatePriceTrendAnalysis(products = [], options = {}) {
  const { timeRange = '6m', category = 'all', season = 'all' } = options;
  const monthsMap = { '1m': 1, '3m': 3, '6m': 6, '12m': 12, all: 12 };
  const months = monthsMap[timeRange] || 6;
  const filteredProducts = (Array.isArray(products) ? products : [])
    .filter((product) => category === 'all' || product.category === category);

  const productTrends = filteredProducts.map((product) => {
    const basePrice = Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0);
    if (!Number.isFinite(basePrice) || basePrice <= 0) return null;

    const now = new Date();
    const seasonalPriceFactor = (multiplier) => (
      ['Vegetables', 'Fruits'].includes(product.category)
        ? (multiplier > 1.1 ? 0.85 : 1.1)
        : multiplier
    );
    const getPriceAdjustmentForMonth = (month) => {
      const currentSeason = getCurrentSeason(month);
      const seasonalMultiplier = getSeasonalMultiplier(product.category, currentSeason.key);
      return seasonalPriceFactor(seasonalMultiplier)
        * getFestivalBoostForMonth(product.category, month).multiplier;
    };
    const isSelectedSeason = (point) => season === 'all' || point.seasonKey === season;
    const historicalPrices = [];

    for (let offset = months - 1; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const month = date.getMonth() + 1;
      const currentSeason = getCurrentSeason(month);
      const seasonalMultiplier = getSeasonalMultiplier(product.category, currentSeason.key);
      const festivalBoost = getFestivalBoostForMonth(product.category, month);
      const sampleKey = `${product.id || product.name}:${date.getFullYear()}-${month}`;
      const noise = 0.9 + sampleValue(`${sampleKey}:price`) * 0.2;
      const price = Math.max(0.01, Math.round(
        basePrice
          * seasonalPriceFactor(seasonalMultiplier)
          * festivalBoost.multiplier
          * noise
          * 100,
      ) / 100);

      historicalPrices.push({
        date: date.toISOString().split('T')[0],
        month: date.toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
        year: date.getFullYear(),
        price,
        volume: Math.round((500 + sampleValue(`${sampleKey}:volume`) * 1000) * seasonalMultiplier),
        season: currentSeason.label,
        seasonKey: currentSeason.key,
        festival: festivalBoost.festival,
      });
    }

    const selectedHistory = historicalPrices.filter(isSelectedSeason);
    const lastPrice = selectedHistory[selectedHistory.length - 1]?.price
      ?? historicalPrices[historicalPrices.length - 1]?.price
      ?? basePrice;
    const forecast = [];
    let previousPrice = lastPrice;
    let previousAdjustment = getPriceAdjustmentForMonth(now.getMonth() + 1);

    for (let offset = 1; offset <= months; offset += 1) {
      const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const month = date.getMonth() + 1;
      const currentSeason = getCurrentSeason(month);
      const festivalBoost = getFestivalBoostForMonth(product.category, month);
      const confidence = Math.max(45, 90 - offset * 4);
      const priceAdjustment = getPriceAdjustmentForMonth(month);
      const trend = (sampleValue(`${product.id || product.name}:price-trend`) - 0.5) * 0.08;
      const predictedPrice = Math.max(0.01, Math.round(
        previousPrice
          * (1 + trend)
          * (priceAdjustment / Math.max(previousAdjustment, 0.01))
          * 100,
      ) / 100);
      const changePct = previousPrice > 0
        ? Math.round(((predictedPrice - previousPrice) / previousPrice) * 1000) / 10
        : 0;
      const trendDirection = changePct > 3 ? 'rising' : changePct < -3 ? 'falling' : 'stable';

      forecast.push({
        date: date.toISOString().split('T')[0],
        month: date.toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
        year: date.getFullYear(),
        predictedPrice,
        confidence,
        lowerBound: Math.max(0.01, Math.round(predictedPrice * (1 - (100 - confidence) / 100) * 100) / 100),
        upperBound: Math.round(predictedPrice * (1 + (100 - confidence) / 100) * 100) / 100,
        changePct,
        trend: trendDirection,
        season: currentSeason.label,
        seasonKey: currentSeason.key,
        festival: festivalBoost.festival,
      });
      previousPrice = predictedPrice;
      previousAdjustment = priceAdjustment;
    }

    const selectedForecast = forecast.filter(isSelectedSeason);
    if (selectedHistory.length === 0 && selectedForecast.length === 0) return null;
    const firstHistoryPrice = selectedHistory[0]?.price ?? lastPrice;
    const lastHistoryPrice = selectedHistory[selectedHistory.length - 1]?.price ?? lastPrice;
    const priceChange = firstHistoryPrice > 0
      ? ((lastHistoryPrice - firstHistoryPrice) / firstHistoryPrice) * 100
      : 0;
    const historyValues = selectedHistory.map((entry) => entry.price);
    const volatility = historyValues.length > 1 && lastHistoryPrice > 0
      ? Math.round((Math.max(...historyValues) - Math.min(...historyValues)) / lastHistoryPrice * 100)
      : 0;

    return {
      productId: product.id,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      unit: product.unit,
      currentPrice: lastHistoryPrice,
      historicalPrices: selectedHistory,
      forecast: selectedForecast,
      priceChange: Math.round(priceChange * 100) / 100,
      trend: priceChange > 2 ? 'rising' : priceChange < -2 ? 'falling' : 'stable',
      volatility,
      momentum: priceChange > 0 ? 'positive' : priceChange < 0 ? 'negative' : 'neutral',
    };
  }).filter(Boolean);

  // Generate price alerts with unique IDs
  const alerts = productTrends.map((trend) => {
    const alertId = `price-alert-${trend.productId}`;
    const severity = trend.volatility > 30 ? 'critical' : trend.volatility > 15 ? 'warning' : 'info';
    const icon = severity === 'critical' ? '🚨' : severity === 'warning' ? '⚠️' : 'ℹ️';

    let message, recommendation;

    if (trend.trend === 'rising' && trend.priceChange > 10) {
      message = `${trend.productName} prices surging ${trend.priceChange.toFixed(1)}% over ${timeRange}`;
      recommendation = 'Consider locking in forward contracts or increasing inventory before further price increases';
    } else if (trend.trend === 'falling' && trend.priceChange < -10) {
      message = `${trend.productName} prices declining ${Math.abs(trend.priceChange).toFixed(1)}% over ${timeRange}`;
      recommendation = 'Monitor for buying opportunities; consider delaying sales if storage permits';
    } else if (trend.volatility > 25) {
      message = `${trend.productName} showing high price volatility (${trend.volatility.toFixed(1)}%)`;
      recommendation = 'Use price hedging strategies; set price alerts for key thresholds';
    } else {
      message = `${trend.productName} prices stable with ${trend.volatility.toFixed(1)}% volatility`;
      recommendation = 'Standard procurement planning recommended';
    }

    return {
      id: alertId,
      productId: trend.productId,
      productName: trend.productName,
      category: trend.category,
      severity,
      icon,
      message,
      recommendation,
      currentPrice: trend.currentPrice,
      priceChange: trend.priceChange,
      volatility: trend.volatility,
    };
  });

  return {
    products: productTrends,
    alerts,
  };
}

/**
 * Generate stock insights for platform/admin view
 */
export function generateStockInsights(farmerId, products) {
  // Use the stockInsights utility
  return {
    alerts: products.map(product => {
      const currentStock = Number(product.currentStock ?? 0);
      const reorderPoint = Number(product.reorderPoint ?? Math.floor(currentStock * 0.3));
      const maxStock = Number(product.maxStock ?? currentStock * 3);
      const basePrice = Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0);
      const avgDailySales = Math.max(1, Math.round((basePrice * 0.1) + sampleValue(`${product.id || product.name}:daily-sales`) * 20));
      const daysOfStock = Math.floor(currentStock / avgDailySales);

      let status = 'healthy';
      let severity = 'low';
      let suggestedAction = 'Maintain current stock levels';
      let suggestedQuantity = 0;
      let suggestedDiscount = 0;

      if (currentStock <= 0) {
        status = 'out_of_stock';
        severity = 'critical';
        suggestedAction = 'Emergency restock required';
        suggestedQuantity = maxStock;
      } else if (currentStock <= reorderPoint * 0.5) {
        status = 'critical_low';
        severity = 'critical';
        suggestedAction = 'Urgent restock needed';
        suggestedQuantity = maxStock - currentStock;
      } else if (currentStock <= reorderPoint) {
        status = 'low_stock';
        severity = 'high';
        suggestedAction = 'Place restock order soon';
        suggestedQuantity = maxStock - currentStock;
      } else if (daysOfStock > 90 && currentStock > maxStock * 0.8) {
        status = 'overstocked';
        severity = 'medium';
        suggestedAction = 'Consider promotional pricing';
        suggestedDiscount = 10 + Math.floor(sampleValue(`${product.id || product.name}:discount`) * 15);
      } else if (daysOfStock > 60) {
        status = 'excess';
        severity = 'low';
        suggestedAction = 'Monitor sales velocity';
        suggestedDiscount = 5;
      }

      return {
        id: `stock-alert-${product.id}`,
        productId: product.id,
        product,
        status,
        severity,
        currentStock,
        reorderPoint,
        maxStock,
        avgDailySales,
        daysOfStock,
        suggestedAction,
        suggestedQuantity,
        suggestedDiscount,
        timestamp: new Date().toISOString(),
        stockValue: currentStock * basePrice,
      };
    }).filter(a => a.severity !== 'low' || a.status === 'excess').slice(0, 20),
    summary: {
      totalProducts: products.length,
      criticalAlerts: 0,
      lowStockItems: 0,
      overstockedItems: 0,
      totalStockValue: products.reduce((sum, product) =>
        sum + Number(product.currentStock ?? 0) * Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0), 0),
    }
  };
}

/**
 * Generate farmer recommendations for platform/admin view
 */
export function generateFarmerRecommendations(farmerId, products) {
  const currentSeason = getCurrentSeason();

  return products.map(product => {
    const seasonalMultiplier = getSeasonalMultiplier(product.category, currentSeason.key);
    const forecast = generateDemandForecast(product, 3);
    const growth = forecast.length > 1
      ? ((forecast[1].predictedDemand - forecast[0].predictedDemand) / forecast[0].predictedDemand) * 100
      : 0;

    let reason = '';
    let type = 'production';
    let priority = 'medium';
    let confidence = 70 + Math.floor(sampleValue(`${product.id || product.name}:recommendation-confidence`) * 25);

    if (growth > 25) {
      reason = `High demand growth predicted (${Math.round(growth)}%) - expand production`;
      type = 'expansion';
      priority = 'high';
      confidence = 85;
    } else if (seasonalMultiplier > 1.2) {
      reason = `Peak season for ${product.category} - maximize yield`;
      type = 'seasonal';
      priority = 'high';
      confidence = 80;
    } else if (growth < -15) {
      reason = `Demand declining (${Math.round(growth)}%) - consider crop rotation`;
      type = 'diversification';
      priority = 'high';
      confidence = 75;
    } else {
      reason = `Steady demand - maintain current production`;
      priority = 'low';
      confidence = 65;
    }

    const score = Math.min(1,
      (seasonalMultiplier > 1 ? 0.4 : 0) +
      (growth > 0 ? Math.min(0.4, growth / 50) : 0) +
      0.2
    );

    return {
      product,
      score: Math.round(score * 100) / 100,
      reason,
      type,
      priority,
      confidence,
      predictedGrowth: Math.round(growth),
      season: currentSeason.label,
      matchReason: reason,
    };
  }).sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    return b.score - a.score;
  }).slice(0, 10);
}

// Export all utilities
export default {
  INDIAN_SEASONS,
  getCurrentSeason,
  getSeasonalMultiplier,
  getFestivalBoost,
  generateHistoricalDemand,
  generateDemandForecast,
  getCategoryForecastSummary,
  getTopGrowthProducts,
  generateFarmerInsights,
  generateFarmerDemandForecast,
  generatePriceTrendAnalysis,
  generateStockInsights,
  generateFarmerRecommendations,
};