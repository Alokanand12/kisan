/**
 * Simulated Recommendation Engine
 *
 * This is a DEMO implementation with simulated recommendations for KisanSetu.
 * All recommendations are clearly labeled as "Simulated Demo Recommendations" and NOT real AI/ML.
 *
 * Uses collaborative filtering, content-based filtering, and contextual signals
 * to generate personalized product recommendations for customers and farmers.
 */

import products from '../data/products';
import {
  FESTIVAL_BOOSTS,
  getSeasonalMultiplier,
  getCurrentSeason,
  getFestivalBoost,
} from './demandForecast';

function sampleValue(seed) {
  let hash = 2166136261;
  for (const character of String(seed)) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

export const AI_DEMO_REGIONS = ['Maharashtra', 'Punjab', 'Karnataka', 'Uttar Pradesh', 'Gujarat', 'Haryana'];

export const AI_DEMO_CROPS = [
  { name: 'Tomato', category: 'Vegetable', unit: 'kg', demand: 82, price: 34, movement: 8.2, cost: 42000, returnMin: 76000, returnMax: 108000, seasons: ['Kharif', 'Rabi'], soils: ['Loamy', 'Sandy loam'], water: 'High', regions: ['Maharashtra', 'Karnataka', 'Punjab'] },
  { name: 'Onion', category: 'Vegetable', unit: 'kg', demand: 76, price: 29, movement: 4.6, cost: 36000, returnMin: 68000, returnMax: 96000, seasons: ['Rabi', 'Kharif'], soils: ['Loamy', 'Black soil'], water: 'Medium', regions: ['Maharashtra', 'Karnataka', 'Gujarat'] },
  { name: 'Wheat', category: 'Grain', unit: 'kg', demand: 69, price: 28, movement: 2.4, cost: 31000, returnMin: 56000, returnMax: 78000, seasons: ['Rabi'], soils: ['Loamy', 'Clay'], water: 'Medium', regions: ['Punjab', 'Haryana', 'Uttar Pradesh'] },
  { name: 'Rice', category: 'Grain', unit: 'kg', demand: 91, price: 38, movement: 5.1, cost: 39000, returnMin: 70000, returnMax: 99000, seasons: ['Kharif'], soils: ['Clay', 'Loamy'], water: 'High', regions: ['Punjab', 'Karnataka', 'Uttar Pradesh'] },
  { name: 'Maize', category: 'Grain', unit: 'kg', demand: 64, price: 24, movement: 3.2, cost: 28000, returnMin: 49000, returnMax: 72000, seasons: ['Kharif', 'Rabi'], soils: ['Sandy loam', 'Loamy'], water: 'Low', regions: ['Karnataka', 'Maharashtra', 'Uttar Pradesh'] },
  { name: 'Potato', category: 'Vegetable', unit: 'kg', demand: 73, price: 26, movement: -1.8, cost: 40000, returnMin: 67000, returnMax: 91000, seasons: ['Rabi'], soils: ['Sandy loam', 'Loamy'], water: 'Medium', regions: ['Uttar Pradesh', 'Punjab', 'Karnataka'] },
  { name: 'Soybean', category: 'Pulse', unit: 'kg', demand: 58, price: 46, movement: 6.7, cost: 33000, returnMin: 59000, returnMax: 86000, seasons: ['Kharif'], soils: ['Black soil', 'Loamy'], water: 'Low', regions: ['Maharashtra', 'Madhya Pradesh', 'Karnataka'] },
  { name: 'Cotton', category: 'Cash crop', unit: 'kg', demand: 61, price: 72, movement: 3.8, cost: 47000, returnMin: 82000, returnMax: 118000, seasons: ['Kharif'], soils: ['Black soil', 'Loamy'], water: 'Medium', regions: ['Maharashtra', 'Gujarat', 'Punjab'] },
];

export function getCropRecommendations({ region, season, soil, water } = {}) {
  if (!AI_DEMO_REGIONS.includes(region)
    || !['Kharif', 'Rabi', 'Zaid'].includes(season)
    || !['Loamy', 'Clay', 'Sandy loam', 'Black soil'].includes(soil)
    || !['Low', 'Medium', 'High'].includes(water)) {
    return [];
  }

  return AI_DEMO_CROPS
    .filter((crop) => crop.seasons.includes(season)
      && crop.soils.includes(soil)
      && crop.water === water)
    .map((crop) => {
      const regionMatch = crop.regions.includes(region);
      return {
        ...crop,
        matchScore: regionMatch ? 100 : 80,
        reason: regionMatch
          ? `Listed for ${region}; suitable for ${season} in ${soil.toLowerCase()} soil and needs ${water.toLowerCase()} water, matching your selection.`
          : `Suitable for ${season} in ${soil.toLowerCase()} soil and needs ${water.toLowerCase()} water; local suitability in ${region} needs confirmation.`,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore || b.demand - a.demand)
    .slice(0, 4);
}

/**
 * Simulated user behavior data (in real app, this comes from analytics)
 */
const SIMULATED_USER_BEHAVIOR = {
  // User preferences by category (affinity scores 0-1)
  categoryAffinities: {},
  // Purchase frequency by category
  purchaseFrequency: {},
  // Price sensitivity (0-1, higher = more price sensitive)
  priceSensitivity: {},
  // Preferred regions/farmers
  preferredRegions: {},
  // Dietary preferences
  dietaryTags: {},
};

/**
 * Initialize simulated user profile
 */
function getUserProfile(userId) {
  // In demo, generate consistent pseudo-random profile based on userId
  let seed = (userId || 'demo-user').split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const rand = (max = 1) => {
    const x = Math.sin(seed++) * 10000;
    return (x - Math.floor(x)) * max;
  };

  const categories = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Dairy'];

  return {
    categoryAffinities: Object.fromEntries(
      categories.map(c => [c, 0.3 + rand(0.7)])
    ),
    purchaseFrequency: Object.fromEntries(
      categories.map(c => [c, Math.round(rand(10))])
    ),
    priceSensitivity: 0.2 + rand(0.6),
    preferredRegions: ['Punjab', 'Maharashtra', 'Karnataka', 'Tamil Nadu'].slice(0, 1 + Math.floor(rand(3))),
    dietaryTags: ['organic', 'pesticide-free', 'local'].filter(() => rand() > 0.5),
  };
}

/**
 * Calculate content-based similarity between products
 */
function calculateContentSimilarity(productA, productB) {
  let score = 0;

  // Same category = high similarity
  if (productA.category === productB.category) score += 0.4;

  // Same unit type
  if (productA.unit === productB.unit) score += 0.1;

  // Similar price range (±30%)
  const priceA = Number(productA.basePrice);
  const priceB = Number(productB.basePrice);
  const priceRatio = priceA > 0 && priceB > 0
    ? Math.min(priceA, priceB) / Math.max(priceA, priceB)
    : 0;
  if (priceRatio > 0.7) score += 0.2;

  // Seasonal overlap (same peak season)
  const season = getCurrentSeason();
  const multA = getSeasonalMultiplier(productA.category, season.key);
  const multB = getSeasonalMultiplier(productB.category, season.key);
  if (multA > 1.1 && multB > 1.1) score += 0.15;

  // Festival overlap
  const festA = getFestivalBoost(productA.category);
  const festB = getFestivalBoost(productB.category);
  if (festA.festival && festB.festival && festA.festival === festB.festival) score += 0.15;

  return Math.min(1, score);
}

/**
 * Get collaborative filtering recommendations (users who bought X also bought Y)
 */
function getCollaborativeRecommendations(userId, targetProductId, limit = 5) {
  const userProfile = getUserProfile(userId);
  const targetProduct = products.find(p => p.id === targetProductId);
  if (!targetProduct) return [];

  // Simulate "frequently bought together" patterns
  const bundlePatterns = {
    Vegetables: ['Fruits', 'Spices'],
    Fruits: ['Vegetables', 'Dairy'],
    Grains: ['Pulses', 'Spices'],
    Pulses: ['Grains', 'Spices', 'Vegetables'],
    Spices: ['Vegetables', 'Grains', 'Pulses'],
    Dairy: ['Fruits', 'Grains'],
  };

  const relatedCategories = bundlePatterns[targetProduct.category] || [];

  return products
    .filter(p => p.id !== targetProductId && relatedCategories.includes(p.category))
    .map(p => ({
      product: p,
      score: 0.6 + sampleValue(`${userId}:${targetProductId}:${p.id}:collaborative`) * 0.3,
      reason: `Customers who bought ${targetProduct.name} also buy ${p.name}`,
      type: 'collaborative',
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get content-based recommendations (similar products)
 */
function getContentBasedRecommendations(userId, targetProductId, limit = 5) {
  const targetProduct = products.find(p => p.id === targetProductId);
  if (!targetProduct) return [];
  const targetPrice = Number(targetProduct.basePrice);
  if (!Number.isFinite(targetPrice) || targetPrice <= 0) return [];

  return products
    .filter(p => p.id !== targetProductId)
    .map(p => ({
      product: p,
      similarity: calculateContentSimilarity(targetProduct, p),
      reason: `Similar to ${targetProduct.name} - same ${targetProduct.category.toLowerCase()} category`,
      type: 'content',
    }))
    .filter(r => r.similarity > 0.3)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

/**
 * Get seasonal recommendations
 */
function getSeasonalRecommendations(userId, limit = 6) {
  const season = getCurrentSeason();
  const userProfile = getUserProfile(userId);

  return products
    .filter(p => getSeasonalMultiplier(p.category, season.key) > 1.0)
    .map(p => {
      const seasonalMult = getSeasonalMultiplier(p.category, season.key);
      const affinity = userProfile.categoryAffinities[p.category] || 0.5;
      const score = (seasonalMult - 1) * 0.5 + affinity * 0.5;

      return {
        product: p,
        score: Math.min(1, score),
        reason: `In season now (${season.name}) - ${p.category} are at peak freshness`,
        type: 'seasonal',
        season: season.label,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get festival-based recommendations
 */
function getFestivalRecommendations(userId, limit = 4) {
  const today = new Date();
  const festivalBoost = FESTIVAL_BOOSTS.find(f =>
    f.month === today.getMonth() + 1 &&
    today.getDate() >= f.dayRange[0] &&
    today.getDate() <= f.dayRange[1]
  );

  if (!festivalBoost) return [];

  const userProfile = getUserProfile(userId);

  return products
    .filter(p => festivalBoost.categories.includes(p.category))
    .map(p => {
      const affinity = userProfile.categoryAffinities[p.category] || 0.5;
      const score = (festivalBoost.multiplier - 1) * 0.4 + affinity * 0.6;

      return {
        product: p,
        score: Math.min(1, score),
        reason: `${festivalBoost.name} special - ${p.category} traditionally in high demand`,
        type: 'festival',
        festival: festivalBoost.name,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get price-sensitive recommendations (budget-friendly alternatives)
 */
function getBudgetRecommendations(userId, targetProductId, limit = 3) {
  const userProfile = getUserProfile(userId);
  const targetProduct = products.find(p => p.id === targetProductId);
  if (!targetProduct) return [];

  // High price sensitivity = show cheaper alternatives
  if (userProfile.priceSensitivity < 0.5) return [];

  return products
    .filter(p => p.id !== targetProductId && p.category === targetProduct.category && Number(p.basePrice) > 0 && p.basePrice < targetPrice * 0.8)
    .map(p => ({
      product: p,
      score: (1 - userProfile.priceSensitivity) * 0.5 + (1 - p.basePrice / targetPrice) * 0.5,
      reason: `Budget-friendly alternative to ${targetProduct.name} - save ${Math.round((1 - p.basePrice/targetPrice)*100)}%`,
      type: 'budget',
      savings: Math.round((1 - p.basePrice/targetProduct.basePrice)*100),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get farmer-specific recommendations (for farmer dashboard)
 */
function getFarmerRecommendations(farmerId, farmerProducts, limit = 6) {
  const season = getCurrentSeason();

  return farmerProducts
    .map(p => {
      const seasonalMult = getSeasonalMultiplier(p.category, season.key);
      const forecast = generateDemandForecast(p.id, 3);
      const growth = forecast[1] ?
        ((forecast[1].predictedDemand - forecast[0].predictedDemand) / forecast[0].predictedDemand) * 100 : 0;

      let reason = '';
      let type = 'production';
      let priority = 'medium';

      if (growth > 25) {
        reason = `High demand growth predicted (${Math.round(growth)}%) - expand production`;
        type = 'expansion';
        priority = 'high';
      } else if (seasonalMult > 1.2) {
        reason = `Peak season for ${p.category} - maximize yield`;
        type = 'seasonal';
        priority = 'high';
      } else if (growth < -15) {
        reason = `Demand declining (${Math.round(growth)}%) - consider crop rotation`;
        type = 'diversification';
        priority = 'high';
      } else {
        reason = `Steady demand - maintain current production`;
        priority = 'low';
      }

      const score = Math.min(1,
        (seasonalMult > 1 ? 0.4 : 0) +
        (growth > 0 ? Math.min(0.4, growth / 50) : 0) +
        0.2
      );

      return {
        product: p,
        score,
        reason,
        type,
        priority,
        predictedGrowth: Math.round(growth),
        season: season.label,
      };
    })
    .sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return b.score - a.score;
    })
    .slice(0, limit);
}

/**
 * Get cross-sell recommendations for cart/checkout
 */
function getCrossSellRecommendations(cartItems, limit = 4) {
  if (!cartItems || cartItems.length === 0) return [];

  const cartCategories = [...new Set(cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    return product?.category;
  }).filter(Boolean))];

  const bundlePatterns = {
    Vegetables: ['Spices', 'Fruits'],
    Fruits: ['Dairy', 'Vegetables'],
    Grains: ['Pulses', 'Spices'],
    Pulses: ['Grains', 'Spices'],
    Spices: ['Vegetables', 'Grains', 'Pulses'],
    Dairy: ['Fruits', 'Grains'],
  };

  const recommendedCategories = new Set();
  cartCategories.forEach(cat => {
    (bundlePatterns[cat] || []).forEach(c => recommendedCategories.add(c));
  });

  // Remove categories already in cart
  cartCategories.forEach(c => recommendedCategories.delete(c));

  return products
    .filter(p => recommendedCategories.has(p.category))
    .map(p => {
      const matchingCategory = [...recommendedCategories].find(c => c === p.category);
      return {
        product: p,
        score: 0.5 + sampleValue(`${p.id}:${cartCategories.join(',')}:cross-sell`) * 0.3,
        reason: `Pairs well with your ${cartCategories.join(', ')}`,
        type: 'cross-sell',
        matchingCategory,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get personalized homepage recommendations
 */
export function getPersonalizedRecommendations(userId, context = 'homepage', options = {}) {
  const {
    targetProductId,
    cartItems,
    farmerProducts,
    limit = 10
  } = options;

  const userProfile = getUserProfile(userId);
  const recommendations = [];

  // Context-specific recommendations
  switch (context) {
    case 'homepage':
      // Mix of seasonal, trending, and personalized
      recommendations.push(...getSeasonalRecommendations(userId, Math.ceil(limit * 0.4)));
      recommendations.push(...getFestivalRecommendations(userId, Math.ceil(limit * 0.2)));
      // Add category affinity based
      const topCategories = Object.entries(userProfile.categoryAffinities)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([cat]) => cat);

      topCategories.forEach(cat => {
        const catProducts = products
          .filter(p => p.category === cat)
          .map(p => ({
            product: p,
            score: userProfile.categoryAffinities[cat],
            reason: `Based on your interest in ${cat}`,
            type: 'personalized',
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 2);
        recommendations.push(...catProducts);
      });
      break;

    case 'product-detail':
      if (targetProductId) {
        recommendations.push(...getCollaborativeRecommendations(userId, targetProductId, Math.ceil(limit * 0.4)));
        recommendations.push(...getContentBasedRecommendations(userId, targetProductId, Math.ceil(limit * 0.4)));
        recommendations.push(...getBudgetRecommendations(userId, targetProductId, Math.ceil(limit * 0.2)));
      }
      break;

    case 'cart':
    case 'checkout':
      if (cartItems) {
        recommendations.push(...getCrossSellRecommendations(cartItems, limit));
      }
      break;

    case 'farmer-dashboard':
      if (farmerProducts) {
        return getFarmerRecommendations(userId, farmerProducts, limit);
      }
      break;
  }

  // Deduplicate by product ID
  const seen = new Set();
  const unique = recommendations.filter(r => {
    if (seen.has(r.product.id)) return false;
    seen.add(r.product.id);
    return true;
  });

  return unique
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get "Trending Now" recommendations (simulated)
 */
export function getTrendingRecommendations(limit = 8) {
  const season = getCurrentSeason();

  return products
    .filter(p => getSeasonalMultiplier(p.category, season.key) > 1.0)
    .map(p => {
      const seasonalMult = getSeasonalMultiplier(p.category, season.key);
      const trendingScore = (seasonalMult - 1) * 0.6 + sampleValue(`${p.id}:trending`) * 0.4;

      return {
        product: p,
        score: trendingScore,
        reason: `Trending in ${season.name} season`,
        type: 'trending',
        season: season.label,
        trendRank: 0, // Will be set after sort
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r, i) => ({ ...r, trendRank: i + 1 }));
}

/**
 * Get "New Arrivals" recommendations
 */
export function getNewArrivalsRecommendations(limit = 6) {
  // Simulate new products (in real app, check createdAt date)
  return products
    .slice(-50) // Last 50 products as "new"
    .map(p => ({
      product: p,
      score: 0.7 + sampleValue(`${p.id}:new-arrival`) * 0.3,
      reason: 'New arrival',
      type: 'new-arrival',
    }))
    .slice(0, limit);
}

/**
 * Generate explanation for a recommendation
 */
export function generateRecommendationExplanation(recommendation) {
  const explanations = {
    collaborative: `Other customers with similar preferences also purchased this`,
    content: `Similar to products you've viewed or purchased`,
    seasonal: `Currently in peak season for maximum freshness and flavor`,
    festival: `Traditionally popular during this festival period`,
    budget: `More affordable alternative with similar quality`,
    'cross-sell': `Complements items already in your cart`,
    personalized: `Matches your purchase history and preferences`,
    trending: `Popular among customers right now`,
    'new-arrival': `Recently added to our marketplace`,
    expansion: `High demand growth predicted - good selling opportunity`,
    diversification: `Consider diversifying as demand for current crops may decline`,
  };

  return explanations[recommendation.type] || 'Recommended for you';
}

// Re-export demand forecast function for farmer recommendations
import { generateDemandForecast } from './demandForecast';

/**
 * Generate seasonal data for admin/platform view
 */
export function generateSeasonalData(category = undefined) {
  const seasons = [
    {
      key: 'kharif',
      label: 'Kharif (Monsoon)',
      name: 'Monsoon Season',
      months: [6, 7, 8, 9, 10],
      description: 'Monsoon season (Jun-Oct) - Ideal for rice, maize, cotton, soybeans, and kharif pulses',
      icon: 'CloudRain',
      color: 'var(--color-primary)',
      categories: ['Grains', 'Pulses', 'Spices', 'Vegetables'],
      plantingGuidance: 'Sow rice, maize, jowar, bajra, arhar, urad, moong; plant turmeric, ginger, chilli',
      harvestingGuidance: 'Harvest kharif grains, pulses, early spices',
      careGuidance: 'Water management, weed control, drainage, rhizobium inoculation',
    },
    {
      key: 'rabi',
      label: 'Rabi (Winter)',
      name: 'Winter Season',
      months: [11, 12, 1, 2, 3],
      description: 'Winter season (Nov-Mar) - Prime time for wheat, barley, mustard, chana, and rabi vegetables',
      icon: 'Leaf',
      color: 'var(--color-success)',
      categories: ['Grains', 'Pulses', 'Spices', 'Vegetables', 'Dairy'],
      plantingGuidance: 'Sow wheat, barley, oats, chana, masoor, matar; plant cumin, coriander, fennel, citrus, pomegranate, grape',
      harvestingGuidance: 'Harvest rabi grains, pulses, spices, citrus, guava, papaya',
      careGuidance: 'Timely irrigation, nutrient management, winter protection, fertilizer application',
    },
    {
      key: 'zaid',
      label: 'Zaid (Summer)',
      name: 'Summer Season',
      months: [4, 5, 6],
      description: 'Summer season (Apr-Jun) - Short season for watermelon, cucumber, fodder crops, and summer vegetables',
      icon: 'Sun',
      color: 'var(--color-warning)',
      categories: ['Vegetables', 'Fruits', 'Dairy'],
      plantingGuidance: 'Plant cucumber, bitter gourd, bottle gourd, watermelon, muskmelon; fodder (sorghum, maize)',
      harvestingGuidance: 'Harvest summer vegetables, fruits, green fodder',
      careGuidance: 'Frequent irrigation, mulching, heat stress management, water access',
    },
  ];

  const currentMonth = new Date().getMonth() + 1;
  const currentSeason = seasons.find(s => s.months.includes(currentMonth)) || seasons[0];

  let filteredSeasons = seasons;
  if (category) {
    filteredSeasons = seasons.map(s => ({
      ...s,
      categories: s.categories.filter(c => c === category),
    })).filter(s => s.categories.length > 0);
  }

  const multiplier = getSeasonalMultiplier(category || 'Vegetables', currentSeason.key);
  const today = new Date();
  const festivalBoost = getFestivalBoost(category || 'Vegetables', today);

  return {
    currentSeason,
    seasons: filteredSeasons,
    upcomingFestivals: FESTIVAL_BOOSTS
      .filter((festival) => !category || festival.categories.includes(category))
      .sort((a, b) => ((a.month - currentMonth + 12) % 12) - ((b.month - currentMonth + 12) % 12))
      .slice(0, 5),
    categoryFilter: category || 'all',
    multiplier,
    festivalBoost,
  };
}

export default {
  getPersonalizedRecommendations,
  getTrendingRecommendations,
  getNewArrivalsRecommendations,
  getCrossSellRecommendations,
  getFarmerRecommendations,
  generateRecommendationExplanation,
  generateSeasonalData,
};