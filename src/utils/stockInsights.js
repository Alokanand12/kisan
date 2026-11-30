/**
 * Simulated Stock Insights & Inventory Alerts
 *
 * This is a DEMO implementation with simulated stock predictions for KisanSetu.
 * All predictions are clearly labeled as "Simulated Demo Predictions" and NOT real AI/ML.
 *
 * Analyzes demand forecasts, current inventory, and supply patterns to generate
 * actionable stock alerts and inventory recommendations for farmers and admins.
 */

import { products } from '../data/products';
import { generateDemandForecast, getCurrentSeason, getSeasonalMultiplier } from './demandForecast';

/**
 * Simulated farmer inventory data (in real app, from database)
 */
const SIMULATED_INVENTORY = {};

/**
 * Initialize simulated inventory for a farmer
 */
function getFarmerInventory(farmerId) {
  if (SIMULATED_INVENTORY[farmerId]) return SIMULATED_INVENTORY[farmerId];

  const farmerProducts = products.filter(p => p.farmerId === farmerId);
  if (farmerProducts.length === 0) {
    // Assign random products to farmer for demo
    const shuffled = [...products].sort(() => Math.random() - 0.5);
    farmerProducts.push(...shuffled.slice(0, 8));
  }

  const inventory = farmerProducts.map(product => {
    const forecast = generateDemandForecast(product.id, 3);
    const currentDemand = forecast[0]?.predictedDemand || 50;
    const baseStock = Math.round(currentDemand * (0.8 + Math.random() * 0.6)); // 80-140% of demand

    return {
      productId: product.id,
      productName: product.name,
      variety: product.variety,
      category: product.category,
      unit: product.unit,
      basePrice: product.basePrice,
      currentStock: baseStock,
      reservedStock: Math.round(baseStock * 0.1), // 10% reserved for pending orders
      availableStock: Math.round(baseStock * 0.9),
      reorderPoint: Math.round(currentDemand * 0.3), // 30% of monthly demand
      maxStockLevel: Math.round(currentDemand * 2), // 2 months of demand
      lastRestocked: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      avgDailySales: Math.round(currentDemand / 30),
      shelfLifeDays: getShelfLife(product.category),
      qualityGrade: ['A', 'B', 'C'][Math.floor(Math.random() * 3)],
      storageCondition: ['Cold Storage', 'Ambient', 'Controlled Atmosphere'][Math.floor(Math.random() * 3)],
    };
  });

  SIMULATED_INVENTORY[farmerId] = inventory;
  return inventory;
}

/**
 * Get shelf life in days by category
 */
function getShelfLife(category) {
  const shelfLife = {
    Vegetables: 7 + Math.floor(Math.random() * 14), // 7-21 days
    Fruits: 5 + Math.floor(Math.random() * 10), // 5-15 days
    Grains: 180 + Math.floor(Math.random() * 180), // 6-12 months
    Pulses: 365, // 1+ year
    Spices: 730, // 2+ years
    Dairy: 3 + Math.floor(Math.random() * 7), // 3-10 days
  };
  return shelfLife[category] || 30;
}

/**
 * Calculate days of stock remaining
 */
function calculateDaysOfStock(item) {
  if (item.avgDailySales <= 0) return 999;
  return Math.floor(item.availableStock / item.avgDailySales);
}

/**
 * Calculate stock status
 */
function getStockStatus(item) {
  const daysOfStock = calculateDaysOfStock(item);
  const stockRatio = item.availableStock / item.reorderPoint;

  if (item.availableStock <= 0) return { status: 'out-of-stock', severity: 'critical', label: 'Out of Stock', color: 'error' };
  if (daysOfStock <= 2) return { status: 'critical', severity: 'critical', label: 'Critical - 2 days left', color: 'error' };
  if (daysOfStock <= 5) return { status: 'low', severity: 'high', label: 'Low Stock - 5 days', color: 'warning' };
  if (stockRatio <= 1.5) return { status: 'reorder', severity: 'medium', label: 'Reorder Soon', color: 'warning' };
  if (item.availableStock > item.maxStockLevel) return { status: 'overstocked', severity: 'low', label: 'Overstocked', color: 'info' };
  if (daysOfStock <= 14) return { status: 'moderate', severity: 'low', label: 'Moderate', color: 'success' };
  return { status: 'healthy', severity: 'low', label: 'Healthy', color: 'success' };
}

/**
 * Calculate days until expiry
 */
function getDaysUntilExpiry(item) {
  const restockDate = new Date(item.lastRestocked);
  const expiryDate = new Date(restockDate.getTime() + item.shelfLifeDays * 24 * 60 * 60 * 1000);
  const now = new Date();
  const diffMs = expiryDate - now;
  return Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
}

/**
 * Get expiry status
 */
function getExpiryStatus(item) {
  const daysLeft = getDaysUntilExpiry(item);

  if (daysLeft <= 0) return { status: 'expired', severity: 'critical', label: 'Expired', action: 'Dispose immediately' };
  if (daysLeft <= 2) return { status: 'expiring-soon', severity: 'critical', label: `${daysLeft} days to expiry`, action: 'Sell immediately or discount' };
  if (daysLeft <= 5) return { status: 'expiring', severity: 'high', label: `${daysLeft} days to expiry`, action: 'Priority sales / discount' };
  if (daysLeft <= 14) return { status: 'watch', severity: 'medium', label: `${daysLeft} days to expiry`, action: 'Monitor closely' };
  return { status: 'fresh', severity: 'low', label: `${daysLeft} days fresh`, action: 'Normal sales' };
}

/**
 * Generate stock alerts for a farmer
 */
export function generateStockAlerts(farmerId) {
  const inventory = getFarmerInventory(farmerId);
  const alerts = [];

  inventory.forEach(item => {
    const stockStatus = getStockStatus(item);
    const expiryStatus = getExpiryStatus(item);
    const forecast = generateDemandForecast(item.productId, 3);
    const nextMonthDemand = forecast[1]?.predictedDemand || 0;
    const currentDemand = forecast[0]?.predictedDemand || 0;
    const demandGrowth = currentDemand > 0 ? ((nextMonthDemand - currentDemand) / currentDemand) * 100 : 0;

    // Critical stock alerts
    if (stockStatus.severity === 'critical') {
      alerts.push({
        id: `stock-${item.productId}-${Date.now()}`,
        type: 'stock-critical',
        severity: 'critical',
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        message: `${item.productName} (${item.variety}) is ${stockStatus.label.toLowerCase()}. Only ${item.availableStock} ${item.unit}(s) available.`,
        currentStock: item.availableStock,
        reorderPoint: item.reorderPoint,
        daysRemaining: calculateDaysOfStock(item),
        recommendedAction: 'Urgent restock required',
        suggestedQuantity: Math.max(item.reorderPoint * 2 - item.availableStock, item.reorderPoint),
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    // Reorder alerts
    else if (stockStatus.severity === 'high' || stockStatus.severity === 'medium') {
      alerts.push({
        id: `stock-${item.productId}-reorder-${Date.now()}`,
        type: 'stock-reorder',
        severity: stockStatus.severity,
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        message: `${item.productName} (${item.variety}) needs reordering. ${item.availableStock} ${item.unit}(s) remaining (reorder point: ${item.reorderPoint}).`,
        currentStock: item.availableStock,
        reorderPoint: item.reorderPoint,
        daysRemaining: calculateDaysOfStock(item),
        recommendedAction: 'Place restock order',
        suggestedQuantity: Math.max(item.reorderPoint * 2 - item.availableStock, item.reorderPoint),
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    // Expiry alerts
    if (expiryStatus.severity === 'critical' || expiryStatus.severity === 'high') {
      alerts.push({
        id: `expiry-${item.productId}-${Date.now()}`,
        type: 'expiry-warning',
        severity: expiryStatus.severity,
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        message: `${item.productName} (${item.variety}) ${expiryStatus.label}. ${expiryStatus.action}.`,
        daysUntilExpiry: getDaysUntilExpiry(item),
        currentStock: item.availableStock,
        recommendedAction: expiryStatus.action,
        suggestedQuantity: item.availableStock, // Sell all
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    // Demand surge alerts (opportunity)
    if (demandGrowth > 30 && stockStatus.status !== 'out-of-stock') {
      alerts.push({
        id: `demand-${item.productId}-${Date.now()}`,
        type: 'demand-surge',
        severity: 'medium',
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        message: `Demand for ${item.productName} (${item.variety}) predicted to surge ${Math.round(demandGrowth)}% next month. Current stock may be insufficient.`,
        currentStock: item.availableStock,
        predictedDemand: nextMonthDemand,
        demandGrowth: Math.round(demandGrowth),
        recommendedAction: 'Increase production / restock',
        suggestedQuantity: Math.round(nextMonthDemand * 1.2 - item.availableStock),
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    // Overstock alerts
    if (stockStatus.status === 'overstocked') {
      alerts.push({
        id: `overstock-${item.productId}-${Date.now()}`,
        type: 'overstock',
        severity: 'low',
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        message: `${item.productName} (${item.variety}) is overstocked (${item.availableStock} ${item.unit}(s)). Consider promotional pricing.`,
        currentStock: item.availableStock,
        maxStockLevel: item.maxStockLevel,
        excessStock: item.availableStock - item.maxStockLevel,
        recommendedAction: 'Run promotion or reduce price',
        suggestedQuantity: 0,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    // Slow moving alerts
    if (item.avgDailySales < 1 && item.availableStock > item.reorderPoint * 2) {
      alerts.push({
        id: `slow-${item.productId}-${Date.now()}`,
        type: 'slow-moving',
        severity: 'low',
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        message: `${item.productName} (${item.variety}) is slow-moving (${item.avgDailySales.toFixed(1)} units/day). ${item.availableStock} ${item.unit}(s) in stock.`,
        currentStock: item.availableStock,
        avgDailySales: item.avgDailySales,
        daysOfStock: calculateDaysOfStock(item),
        recommendedAction: 'Consider discount or bundle',
        suggestedQuantity: 0,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }
  });

  // Sort by severity (critical first) then by timestamp
  const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
  return alerts.sort((a, b) => {
    if (severityOrder[b.severity] !== severityOrder[a.severity]) {
      return severityOrder[b.severity] - severityOrder[a.severity];
    }
    return new Date(b.timestamp) - new Date(a.timestamp);
  });
}

/**
 * Get inventory summary for dashboard
 */
export function getInventorySummary(farmerId) {
  const inventory = getFarmerInventory(farmerId);
  const alerts = generateStockAlerts(farmerId);

  const summary = {
    totalProducts: inventory.length,
    totalStockValue: 0,
    criticalAlerts: 0,
    highAlerts: 0,
    mediumAlerts: 0,
    lowAlerts: 0,
    outOfStock: 0,
    lowStock: 0,
    reorderNeeded: 0,
    overstocked: 0,
    expiringSoon: 0,
    healthy: 0,
    byCategory: {},
  };

  inventory.forEach(item => {
    const stockStatus = getStockStatus(item);
    const expiryStatus = getExpiryStatus(item);
    const value = item.availableStock * item.basePrice;
    summary.totalStockValue += value;

    // Count by status
    switch (stockStatus.status) {
      case 'out-of-stock': summary.outOfStock++; break;
      case 'critical': summary.lowStock++; break;
      case 'low': summary.lowStock++; break;
      case 'reorder': summary.reorderNeeded++; break;
      case 'overstocked': summary.overstocked++; break;
      case 'healthy': summary.healthy++; break;
      default: summary.healthy++;
    }

    if (expiryStatus.severity === 'critical' || expiryStatus.severity === 'high') {
      summary.expiringSoon++;
    }

    // By category
    if (!summary.byCategory[item.category]) {
      summary.byCategory[item.category] = { count: 0, value: 0, alerts: 0 };
    }
    summary.byCategory[item.category].count++;
    summary.byCategory[item.category].value += value;
  });

  // Count alerts by severity
  alerts.forEach(alert => {
    switch (alert.severity) {
      case 'critical': summary.criticalAlerts++; break;
      case 'high': summary.highAlerts++; break;
      case 'medium': summary.mediumAlerts++; break;
      case 'low': summary.lowAlerts++; break;
    }

    if (summary.byCategory[alert.productId]) {
      // Find category
      const item = inventory.find(i => i.productId === alert.productId);
      if (item && summary.byCategory[item.category]) {
        summary.byCategory[item.category].alerts++;
      }
    }
  });

  return summary;
}

/**
 * Get restock recommendations with quantities
 */
export function getRestockRecommendations(farmerId) {
  const inventory = getFarmerInventory(farmerId);
  const recommendations = [];

  inventory.forEach(item => {
    const stockStatus = getStockStatus(item);
    const forecast = generateDemandForecast(item.productId, 3);
    const nextMonthDemand = forecast[1]?.predictedDemand || 0;
    const twoMonthDemand = forecast[2]?.predictedDemand || nextMonthDemand;
    const avgDemand = (nextMonthDemand + twoMonthDemand) / 2;

    if (['out-of-stock', 'critical', 'low', 'reorder'].includes(stockStatus.status)) {
      // Calculate optimal restock quantity
      const safetyStock = Math.round(avgDemand * 0.3); // 30% of monthly demand as safety
      const targetStock = Math.round(avgDemand * 1.5) + safetyStock; // 1.5 months + safety
      const reorderQty = Math.max(targetStock - item.availableStock, item.reorderPoint);

      // Estimate cost and revenue
      const estimatedCost = reorderQty * item.basePrice * 0.6; // Assume 60% cost
      const estimatedRevenue = reorderQty * item.basePrice;
      const estimatedProfit = estimatedRevenue - estimatedCost;

      recommendations.push({
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        category: item.category,
        unit: item.unit,
        currentStock: item.availableStock,
        reorderPoint: item.reorderPoint,
        recommendedQuantity: reorderQty,
        targetStockLevel: targetStock,
        estimatedCost: Math.round(estimatedCost),
        estimatedRevenue: Math.round(estimatedRevenue),
        estimatedProfit: Math.round(estimatedProfit),
        priority: stockStatus.severity === 'critical' ? 'urgent' :
                  stockStatus.severity === 'high' ? 'high' : 'normal',
        reason: stockStatus.label,
        demandForecast: Math.round(avgDemand),
        seasonality: getCurrentSeason().label,
      });
    }
  });

  return recommendations.sort((a, b) => {
    const priorityOrder = { urgent: 3, high: 2, normal: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}

/**
 * Get waste reduction recommendations
 */
export function getWasteReductionRecommendations(farmerId) {
  const inventory = getFarmerInventory(farmerId);
  const recommendations = [];

  inventory.forEach(item => {
    const expiryStatus = getExpiryStatus(item);
    const stockStatus = getStockStatus(item);

    // Expiring soon - discount or donate
    if (['expiring-soon', 'expiring', 'expired'].includes(expiryStatus.status)) {
      const discountPct = expiryStatus.status === 'expired' ? 80 :
                          expiryStatus.status === 'expiring-soon' ? 50 : 30;

      recommendations.push({
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        type: 'discount',
        severity: expiryStatus.severity,
        currentStock: item.availableStock,
        daysUntilExpiry: getDaysUntilExpiry(item),
        suggestedDiscount: discountPct,
        potentialRevenue: Math.round(item.availableStock * item.basePrice * (1 - discountPct / 100)),
        potentialLoss: Math.round(item.availableStock * item.basePrice * 0.6), // Cost basis
        action: expiryStatus.action,
        reason: `Expiring in ${getDaysUntilExpiry(item)} days`,
      });
    }

    // Overstocked - bundle or promote
    if (stockStatus.status === 'overstocked') {
      const excessQty = item.availableStock - item.maxStockLevel;
      recommendations.push({
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        type: 'promotion',
        severity: 'low',
        currentStock: item.availableStock,
        excessQuantity: excessQty,
        suggestedAction: 'Create bundle deal or seasonal promotion',
        potentialRevenue: Math.round(excessQty * item.basePrice * 0.85),
        reason: `${excessQty} ${item.unit}(s) above optimal level`,
      });
    }

    // Slow moving - bundle with fast movers
    if (item.avgDailySales < 0.5 && item.availableStock > item.reorderPoint) {
      const fastMovers = inventory.filter(i => i.avgDailySales > 2 && i.category !== item.category);
      if (fastMovers.length > 0) {
        recommendations.push({
          productId: item.productId,
          productName: item.productName,
          variety: item.variety,
          type: 'bundle',
          severity: 'low',
          currentStock: item.availableStock,
          suggestedBundleWith: fastMovers[0].productName,
          potentialRevenue: Math.round(item.availableStock * item.basePrice * 0.9),
          reason: `Slow moving (${item.avgDailySales.toFixed(1)} units/day)`,
        });
      }
    }
  });

  return recommendations.sort((a, b) => {
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
}

/**
 * Admin-level inventory insights (aggregate across all farmers)
 */
export function getAdminInventoryInsights() {
  // Simulate multiple farmers
  const farmerIds = ['farmer-1', 'farmer-2', 'farmer-3', 'farmer-4', 'farmer-5'];
  const allInventory = [];
  const allAlerts = [];

  farmerIds.forEach(fid => {
    const inv = getFarmerInventory(fid);
    allInventory.push(...inv.map(item => ({ ...item, farmerId: fid })));
    allAlerts.push(...generateStockAlerts(fid).map(a => ({ ...a, farmerId: fid })));
  });

  // Aggregate by product
  const productAggregates = {};
  allInventory.forEach(item => {
    if (!productAggregates[item.productId]) {
      productAggregates[item.productId] = {
        productId: item.productId,
        productName: item.productName,
        variety: item.variety,
        category: item.category,
        unit: item.unit,
        basePrice: item.basePrice,
        totalStock: 0,
        totalValue: 0,
        farmerCount: 0,
        farmers: [],
        avgDaysOfStock: 0,
        totalAvgDailySales: 0,
      };
    }
    const agg = productAggregates[item.productId];
    agg.totalStock += item.availableStock;
    agg.totalValue += item.availableStock * item.basePrice;
    agg.farmerCount++;
    agg.farmers.push({ farmerId: item.farmerId, stock: item.availableStock });
    agg.totalAvgDailySales += item.avgDailySales;
  });

  // Calculate averages
  Object.values(productAggregates).forEach(agg => {
    agg.avgDaysOfStock = agg.totalAvgDailySales > 0 ?
      Math.round(agg.totalStock / agg.totalAvgDailySales) : 999;
  });

  // Top products by stock value
  const topByValue = Object.values(productAggregates)
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 10);

  // Products with critical alerts
  const criticalProducts = allAlerts
    .filter(a => a.severity === 'critical')
    .map(a => {
      const agg = productAggregates[a.productId];
      return {
        productId: a.productId,
        productName: a.productName,
        variety: a.variety,
        alertCount: allAlerts.filter(x => x.productId === a.productId && x.severity === 'critical').length,
        totalStock: agg?.totalStock || 0,
        farmersAffected: [...new Set(allAlerts.filter(x => x.productId === a.productId && x.severity === 'critical').map(x => x.farmerId))],
      };
    });

  // Category-level summary
  const categorySummary = {};
  Object.values(productAggregates).forEach(agg => {
    if (!categorySummary[agg.category]) {
      categorySummary[agg.category] = { products: 0, totalStock: 0, totalValue: 0, alerts: 0 };
    }
    categorySummary[agg.category].products++;
    categorySummary[agg.category].totalStock += agg.totalStock;
    categorySummary[agg.category].totalValue += agg.totalValue;
  });

  allAlerts.forEach(alert => {
    const agg = productAggregates[alert.productId];
    if (agg && categorySummary[agg.category]) {
      categorySummary[agg.category].alerts++;
    }
  });

  return {
    totalProducts: Object.keys(productAggregates).length,
    totalFarmers: farmerIds.length,
    totalStockValue: Object.values(productAggregates).reduce((sum, a) => sum + a.totalValue, 0),
    criticalAlerts: allAlerts.filter(a => a.severity === 'critical').length,
    topProductsByValue: topByValue,
    criticalProducts: [...new Map(criticalProducts.map(p => [p.productId, p])).values()].slice(0, 10),
    categorySummary: Object.entries(categorySummary).map(([category, data]) => ({
      category,
      ...data,
    })),
    recentAlerts: allAlerts
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 20),
  };
}

export default {
  getFarmerInventory,
  getInventorySummary,
  generateStockAlerts,
  getRestockRecommendations,
  getWasteReductionRecommendations,
  getAdminInventoryInsights,
  getStockStatus,
  getExpiryStatus,
  calculateDaysOfStock,
};