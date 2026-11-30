/**
 * Simulated Price Trend Analysis & Demo
 *
 * This is a DEMO implementation with simulated price predictions for KisanSetu.
 * All predictions are clearly labeled as "Simulated Demo Predictions" and NOT real AI/ML.
 *
 * Analyzes historical price data, seasonal patterns, and market indicators to generate
 * price trend forecasts and insights for farmers, customers, and admins.
 */

import { products } from '../data/products';
import { getCurrentSeason, getSeasonalMultiplier, getFestivalBoost, INDIAN_SEASONS } from './demandForecast';

/**
 * Simulated base price history for each product category
 * In real app, this would come from market data APIs (AGMARKNET, eNAM, etc.)
 */
const CATEGORY_BASE_PRICES = {
  Vegetables: { min: 15, max: 80, volatility: 0.25 },
  Fruits: { min: 30, max: 150, volatility: 0.30 },
  Grains: { min: 18, max: 45, volatility: 0.15 },
  Pulses: { min: 60, max: 140, volatility: 0.20 },
  Spices: { min: 100, max: 800, volatility: 0.35 },
  Dairy: { min: 40, max: 120, volatility: 0.10 },
};

/**
 * Generate simulated historical price data (last 12 months)
 */
export function generatePriceHistory(productId, months = 12) {
  const product = products.find(p => p.id === productId);
  if (!product) return [];

  const categoryConfig = CATEGORY_BASE_PRICES[product.category] || { min: 20, max: 100, volatility: 0.2 };
  const basePrice = product.basePrice;
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const history = [];

  for (let i = months - 1; i >= 0; i--) {
    const monthIndex = (currentMonth - i + 12) % 12;
    const year = currentYear - (currentMonth - i < 0 ? 1 : 0);
    const month = monthIndex + 1;

    const season = getCurrentSeason(month);
    const seasonalMult = getSeasonalMultiplier(product.category, season.key);
    const festivalBoost = getFestivalBoost(product.category, new Date(year, monthIndex, 15));

    // Seasonal price adjustment (inverse of demand - high demand = higher prices usually)
    // But for perishables, high supply during harvest = lower prices
    let priceAdjustment = 1.0;
    if (['Vegetables', 'Fruits'].includes(product.category)) {
      // Perishables: harvest season = lower prices
      priceAdjustment = seasonalMult > 1.1 ? 0.85 : 1.1;
    } else {
      // Non-perishables: high demand = higher prices
      priceAdjustment = seasonalMult;
    }

    const festivalAdjustment = festivalBoost.multiplier > 1.0 ? festivalBoost.multiplier * 0.8 + 0.2 : 1.0;

    // Add noise and trend
    const noise = 0.85 + Math.random() * 0.3; // 0.85 to 1.15
    const trend = 1 + (months - i) * 0.008; // Slight annual inflation trend

    const price = Math.round(basePrice * priceAdjustment * festivalAdjustment * noise * trend);
    const minPrice = Math.round(price * (1 - categoryConfig.volatility * 0.5));
    const maxPrice = Math.round(price * (1 + categoryConfig.volatility * 0.5));
    const avgPrice = Math.round((minPrice + maxPrice) / 2);

    history.push({
      month: `${year}-${month.toString().padStart(2, '0')}`,
      monthName: new Date(year, monthIndex).toLocaleString('default', { month: 'short' }),
      year,
      avgPrice,
      minPrice,
      maxPrice,
      openPrice: history.length > 0 ? history[history.length - 1].closePrice : Math.round(basePrice * 0.95),
      closePrice: price,
      volume: Math.round(1000 + Math.random() * 5000),
      season: season.label,
      festival: festivalBoost.festival,
      changePct: history.length > 0 ? Math.round(((price - history[history.length - 1].closePrice) / history[history.length - 1].closePrice) * 100 * 10) / 10 : 0,
    });
  }

  return history;
}

/**
 * Generate price forecast for next N months
 */
export function generatePriceForecast(productId, forecastMonths = 6) {
  const product = products.find(p => p.id === productId);
  if (!product) return [];

  const history = generatePriceHistory(productId, 12);
  const categoryConfig = CATEGORY_BASE_PRICES[product.category] || { min: 20, max: 100, volatility: 0.2 };
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const lastPrice = history[history.length - 1]?.closePrice || product.basePrice;

  const forecast = [];

  for (let i = 1; i <= forecastMonths; i++) {
    const monthIndex = (currentMonth + i) % 12;
    const year = currentYear + (currentMonth + i >= 12 ? 1 : 0);
    const month = monthIndex + 1;

    const season = getCurrentSeason(month);
    const seasonalMult = getSeasonalMultiplier(product.category, season.key);
    const festivalBoost = getFestivalBoost(product.category, new Date(year, monthIndex, 15));

    // Price adjustment logic (same as history)
    let priceAdjustment = 1.0;
    if (['Vegetables', 'Fruits'].includes(product.category)) {
      priceAdjustment = seasonalMult > 1.1 ? 0.85 : 1.1;
    } else {
      priceAdjustment = seasonalMult;
    }

    const festivalAdjustment = festivalBoost.multiplier > 1.0 ? festivalBoost.multiplier * 0.8 + 0.2 : 1.0;
    const trendFactor = 1 + i * 0.01;

    // Confidence decreases further into future
    const confidenceBase = 0.8 - (i - 1) * 0.05;
    const confidence = Math.max(0.4, confidenceBase);

    const intervalPct = Math.round((1 - confidence) * 100);
    const baseForecast = lastPrice * priceAdjustment * festivalAdjustment * trendFactor;
    const predicted = Math.round(baseForecast);
    const lowerBound = Math.round(predicted * (1 - intervalPct / 100));
    const upperBound = Math.round(predicted * (1 + intervalPct / 100));

    const drivers = [];
    if (seasonalMult > 1.1 || seasonalMult < 0.9) drivers.push(`${season.name} season`);
    if (festivalBoost.festival) drivers.push(`${festivalBoost.festival} festival`);
    if (drivers.length === 0) drivers.push('Market baseline');

    // Determine trend direction
    const prevPrice = i === 1 ? lastPrice : forecast[i - 2].predictedPrice;
    const changePct = Math.round(((predicted - prevPrice) / prevPrice) * 100 * 10) / 10;
    let trend = 'stable';
    if (changePct > 3) trend = 'rising';
    else if (changePct < -3) trend = 'falling';

    forecast.push({
      month: `${year}-${month.toString().padStart(2, '0')}`,
      monthName: new Date(year, monthIndex).toLocaleString('default', { month: 'short', year: '2-digit' }),
      predictedPrice: predicted,
      lowerBound,
      upperBound,
      confidence: Math.round(confidence * 100),
      season: season.label,
      festival: festivalBoost.festival,
      drivers,
      trend,
      changePct,
      // Recommendation
      recommendation: trend === 'rising' ? 'Hold / Sell later' : trend === 'falling' ? 'Sell now' : 'Hold',
      // For farmers: suggested action
      farmerAction: trend === 'rising' ? 'Increase production' : trend === 'falling' ? 'Reduce production / Diversify' : 'Maintain current',
    });
  }

  return forecast;
}

/**
 * Get category-level price trend summary
 */
export function getCategoryPriceTrends(category, forecastMonths = 6) {
  const categoryProducts = products.filter(p => p.category === category);
  const forecasts = categoryProducts.map(p => generatePriceForecast(p.id, forecastMonths));

  const summary = [];
  for (let i = 0; i < forecastMonths; i++) {
    const monthForecasts = forecasts.map(f => f[i]).filter(Boolean);
    if (monthForecasts.length === 0) continue;

    const avgPrice = Math.round(monthForecasts.reduce((sum, f) => sum + f.predictedPrice, 0) / monthForecasts.length);
    const avgChange = Math.round(monthForecasts.reduce((sum, f) => sum + f.changePct, 0) / monthForecasts.length * 10) / 10;
    const risingCount = monthForecasts.filter(f => f.trend === 'rising').length;
    const fallingCount = monthForecasts.filter(f => f.trend === 'falling').length;

    summary.push({
      month: monthForecasts[0].month,
      monthName: monthForecasts[0].monthName,
      averagePrice: avgPrice,
      averageChangePct: avgChange,
      productsRising: risingCount,
      productsFalling: fallingCount,
      productsStable: monthForecasts.length - risingCount - fallingCount,
      productCount: monthForecasts.length,
      season: monthForecasts[0].season,
      festival: monthForecasts[0].festival,
      overallTrend: risingCount > fallingCount ? 'rising' : fallingCount > risingCount ? 'falling' : 'stable',
    });
  }

  return summary;
}

/**
 * Get top products by price momentum (biggest predicted changes)
 */
export function getTopPriceMomentumProducts(category = null, limit = 10) {
  let categoryProducts = products;
  if (category) {
    categoryProducts = products.filter(p => p.category === category);
  }

  const momentumData = categoryProducts.map(product => {
    const forecast = generatePriceForecast(product.id, 3);
    const currentPrice = forecast[0]?.predictedPrice || product.basePrice;
    const futurePrice = forecast[2]?.predictedPrice || currentPrice;
    const changePct = currentPrice > 0 ? ((futurePrice - currentPrice) / currentPrice) * 100 : 0;
    const trend = forecast[2]?.trend || 'stable';

    return {
      productId: product.id,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      unit: product.unit,
      currentPrice,
      predictedPrice: futurePrice,
      changePercentage: Math.round(changePct * 10) / 10,
      trend,
      confidence: forecast[2]?.confidence || 50,
      recommendation: forecast[2]?.recommendation || 'Hold',
    };
  });

  return momentumData
    .sort((a, b) => Math.abs(b.changePercentage) - Math.abs(a.changePercentage))
    .slice(0, limit);
}

/**
 * Generate price alerts for significant changes
 */
export function generatePriceAlerts(productId, thresholdPct = 10) {
  const forecast = generatePriceForecast(productId, 3);
  const product = products.find(p => p.id === productId);
  if (!product || forecast.length < 2) return [];

  const alerts = [];
  const currentPrice = forecast[0].predictedPrice;

  forecast.slice(1).forEach((month, index) => {
    const changePct = month.changePct;
    const absChange = Math.abs(changePct);

    if (absChange >= thresholdPct) {
      alerts.push({
        id: `price-${productId}-${month.month}-${Date.now()}`,
        type: changePct > 0 ? 'price-surge' : 'price-drop',
        severity: absChange >= 20 ? 'high' : 'medium',
        productId,
        productName: product.name,
        variety: product.variety,
        category: product.category,
        message: `${product.name} (${product.variety}) price predicted to ${changePct > 0 ? 'rise' : 'fall'} by ${absChange}% in ${month.monthName} (₹${currentPrice} → ₹${month.predictedPrice}/${product.unit})`,
        currentPrice,
        predictedPrice: month.predictedPrice,
        changePercentage: changePct,
        month: month.monthName,
        confidence: month.confidence,
        recommendation: month.recommendation,
        farmerAction: month.farmerAction,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }
  });

  // Seasonal transition alerts
  const nextMonth = forecast[1];
  if (nextMonth && nextMonth.season !== forecast[0].season) {
    alerts.push({
      id: `season-${productId}-${Date.now()}`,
      type: 'seasonal-transition',
      severity: 'medium',
      productId,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      message: `Seasonal transition to ${nextMonth.season} expected - ${product.name} prices typically ${nextMonth.trend === 'rising' ? 'increase' : nextMonth.trend === 'falling' ? 'decrease' : 'stabilize'} during this period`,
      currentPrice,
      predictedPrice: nextMonth.predictedPrice,
      changePercentage: nextMonth.changePct,
      month: nextMonth.monthName,
      confidence: nextMonth.confidence,
      recommendation: nextMonth.recommendation,
      farmerAction: nextMonth.farmerAction,
      timestamp: new Date().toISOString(),
      acknowledged: false,
    });
  }

  return alerts.sort((a, b) => Math.abs(b.changePercentage) - Math.abs(a.changePercentage));
}

/**
 * Get price comparison across products (for customers)
 */
export function getPriceComparison(productIds) {
  const comparisons = productIds.map(id => {
    const product = products.find(p => p.id === id);
    if (!product) return null;

    const forecast = generatePriceForecast(id, 3);
    const currentPrice = forecast[0]?.predictedPrice || product.basePrice;
    const history = generatePriceHistory(id, 3);
    const lastMonthPrice = history[history.length - 1]?.closePrice || currentPrice;
    const momChange = lastMonthPrice > 0 ? ((currentPrice - lastMonthPrice) / lastMonthPrice) * 100 : 0;

    return {
      productId: product.id,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      unit: product.unit,
      currentPrice,
      lastMonthPrice,
      momChangePct: Math.round(momChange * 10) / 10,
      predictedPriceNextMonth: forecast[1]?.predictedPrice || currentPrice,
      predictedChangePct: forecast[1]?.changePct || 0,
      trend: forecast[0]?.trend || 'stable',
      confidence: forecast[0]?.confidence || 50,
      isGoodBuy: forecast[0]?.trend === 'falling' || momChange < -5,
    };
  }).filter(Boolean);

  return comparisons.sort((a, b) => a.currentPrice - b.currentPrice);
}

/**
 * Generate market insights for admin dashboard
 */
export function getMarketPriceInsights() {
  const categories = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Dairy'];
  const insights = [];

  categories.forEach(category => {
    const trends = getCategoryPriceTrends(category, 3);
    const momentum = getTopPriceMomentumProducts(category, 5);

    const avgPrice = trends.length > 0 ?
      Math.round(trends.reduce((sum, t) => sum + t.averagePrice, 0) / trends.length) : 0;
    const avgChange = trends.length > 0 ?
      Math.round(trends.reduce((sum, t) => sum + t.averageChangePct, 0) / trends.length * 10) / 10 : 0;

    // Overall category trend
    const latestTrend = trends[0]?.overallTrend || 'stable';
    const risingProducts = trends[0]?.productsRising || 0;
    const fallingProducts = trends[0]?.productsFalling || 0;

    insights.push({
      category,
      averagePrice: avgPrice,
      averageChangePct: avgChange,
      overallTrend: latestTrend,
      productsRising: risingProducts,
      productsFalling: fallingProducts,
      totalProducts: trends[0]?.productCount || 0,
      topGainers: momentum.filter(m => m.changePercentage > 0).slice(0, 3),
      topLosers: momentum.filter(m => m.changePercentage < 0).slice(0, 3),
      seasonalNote: trends[0]?.season || '',
      festivalNote: trends[0]?.festival || '',
    });
  });

  // Cross-category insights
  const overallRising = insights.filter(i => i.overallTrend === 'rising').length;
  const overallFalling = insights.filter(i => i.overallTrend === 'falling').length;

  return {
    categoryInsights: insights,
    marketSummary: {
      totalCategories: categories.length,
      categoriesRising: overallRising,
      categoriesFalling: overallFalling,
      categoriesStable: categories.length - overallRising - overallFalling,
      marketTrend: overallRising > overallFalling ? 'bullish' : overallFalling > overallRising ? 'bearish' : 'neutral',
    },
    topOpportunities: insights
      .flatMap(i => i.topGainers.map(g => ({ ...g, category: i.category })))
      .sort((a, b) => b.changePercentage - a.changePercentage)
      .slice(0, 5),
    topRisks: insights
      .flatMap(i => i.topLosers.map(l => ({ ...l, category: i.category })))
      .sort((a, b) => a.changePercentage - b.changePercentage)
      .slice(0, 5),
  };
}

/**
 * Get price trend chart data for Recharts
 */
export function getPriceChartData(productId, months = 12) {
  const history = generatePriceHistory(productId, months);
  const forecast = generatePriceForecast(productId, 6);

  return {
    historical: history.map(h => ({
      month: h.monthName,
      price: h.avgPrice,
      min: h.minPrice,
      max: h.maxPrice,
      volume: h.volume,
      type: 'historical',
    })),
    forecast: forecast.map(f => ({
      month: f.monthName,
      price: f.predictedPrice,
      min: f.lowerBound,
      max: f.upperBound,
      confidence: f.confidence,
      type: 'forecast',
    })),
  };
}

export default {
  generatePriceHistory,
  generatePriceForecast,
  getCategoryPriceTrends,
  getTopPriceMomentumProducts,
  generatePriceAlerts,
  getPriceComparison,
  getMarketPriceInsights,
  getPriceChartData,
  CATEGORY_BASE_PRICES,
};