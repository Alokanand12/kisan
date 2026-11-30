import React from 'react';
import { motion } from 'framer-motion';
import {
  Sun,
  CloudRain,
  Leaf,
  Sparkles,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  ArrowRight,
} from 'lucide-react';
import '../../styles/variables.css';

/**
 * SeasonalInsights - Displays seasonal patterns, festival impacts, and planting/harvesting guidance
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const SeasonalInsights = ({
  product,
  category,
  currentSeason,
  seasonalMultiplier,
  festivalBoost,
  forecastMonths = 6,
  compact = false,
  onViewDetails,
}) => {
  const seasonIcons = {
    kharif: CloudRain,
    rabi: Leaf,
    zaid: Sun,
  };

  const seasonColors = {
    kharif: 'var(--color-primary)',
    rabi: 'var(--color-success)',
    zaid: 'var(--color-warning)',
  };

  const seasonDescriptions = {
    kharif: 'Monsoon season (Jun-Oct) - Ideal for rice, maize, cotton, soybeans, and kharif pulses',
    rabi: 'Winter season (Nov-Mar) - Prime time for wheat, barley, mustard, chana, and rabi vegetables',
    zaid: 'Summer season (Apr-Jun) - Short season for watermelon, cucumber, fodder crops, and summer vegetables',
  };

  const CurrentSeasonIcon = seasonIcons[currentSeason?.key] || Leaf;
  const currentSeasonColor = seasonColors[currentSeason?.key] || 'var(--color-primary)';
  const safeSeasonalMultiplier = seasonalMultiplier ?? 1;

  const getSeasonalGuidance = (category, seasonKey) => {
    const guidance = {
      Vegetables: {
        kharif: { planting: 'Plant leafy greens, okra, brinjal, tomato', harvesting: 'Harvest kharif vegetables', care: 'Ensure drainage, prevent waterlogging' },
        rabi: { planting: 'Plant cauliflower, cabbage, carrot, radish, peas', harvesting: 'Harvest rabi vegetables', care: 'Protect from frost, moderate watering' },
        zaid: { planting: 'Plant cucumber, bitter gourd, bottle gourd, watermelon', harvesting: 'Harvest summer vegetables', care: 'Frequent irrigation, mulching' },
      },
      Fruits: {
        kharif: { planting: 'Plant mango, guava, papaya saplings', harvesting: 'Harvest mango, jamun, litchi', care: 'Monsoon pruning, pest control' },
        rabi: { planting: 'Plant citrus, pomegranate, grape', harvesting: 'Harvest citrus, guava, papaya', care: 'Winter protection, fertilizer application' },
        zaid: { planting: 'Plant watermelon, muskmelon', harvesting: 'Harvest summer fruits', care: 'Regular watering, fruit fly management' },
      },
      Grains: {
        kharif: { planting: 'Sow rice, maize, jowar, bajra', harvesting: 'Harvest kharif grains', care: 'Water management, weed control' },
        rabi: { planting: 'Sow wheat, barley, oats', harvesting: 'Harvest rabi grains', care: 'Timely irrigation, nutrient management' },
        zaid: { planting: 'Limited grain cultivation', harvesting: 'Fodder crops', care: 'Soil preparation for kharif' },
      },
      Pulses: {
        kharif: { planting: 'Sow arhar, urad, moong', harvesting: 'Harvest kharif pulses', care: 'Rhizobium inoculation, drainage' },
        rabi: { planting: 'Sow chana, masoor, matar', harvesting: 'Harvest rabi pulses', care: 'Residual moisture utilization' },
        zaid: { planting: 'Limited pulse cultivation', harvesting: 'Green gram (summer)', care: 'Short duration varieties' },
      },
      Spices: {
        kharif: { planting: 'Plant turmeric, ginger, chilli', harvesting: 'Harvest early spices', care: 'Shade management, mulching' },
        rabi: { planting: 'Plant cumin, coriander, fennel', harvesting: 'Harvest rabi spices', care: 'Cool weather management' },
        zaid: { planting: 'Limited spice planting', harvesting: 'Dry and process', care: 'Post-harvest processing' },
      },
      Dairy: {
        kharif: { planting: 'Fodder cultivation (maize, sorghum)', harvesting: 'Green fodder harvest', care: 'Silage preparation, parasite control' },
        rabi: { planting: 'Fodder (berseem, oats, lucerne)', harvesting: 'Peak milk production', care: 'Balanced nutrition, winter management' },
        zaid: { planting: 'Fodder (sorghum, maize)', harvesting: 'Green fodder', care: 'Heat stress management, water access' },
      },
    };

    return guidance[category]?.[seasonKey] || { planting: 'Consult local agricultural officer', harvesting: 'Seasonal harvest', care: 'Follow standard practices' };
  };

  const guidance = getSeasonalGuidance(category, currentSeason?.key);

  const upcomingFestivals = [
    { name: 'Diwali', month: 10, boost: 1.5, categories: ['Fruits', 'Spices', 'Dairy', 'Vegetables'] },
    { name: 'Holi', month: 3, boost: 1.3, categories: ['Fruits', 'Vegetables', 'Dairy'] },
    { name: 'Eid', month: 4, boost: 1.4, categories: ['Fruits', 'Spices', 'Grains'] },
    { name: 'Christmas', month: 12, boost: 1.2, categories: ['Fruits', 'Dairy', 'Vegetables'] },
    { name: 'Navratri', month: 9, boost: 1.3, categories: ['Fruits', 'Vegetables', 'Dairy'] },
    { name: 'Pongal/Makar Sankranti', month: 1, boost: 1.25, categories: ['Grains', 'Pulses', 'Dairy'] },
    { name: 'Baisakhi', month: 4, boost: 1.2, categories: ['Grains', 'Pulses'] },
    { name: 'Onam', month: 8, boost: 1.3, categories: ['Vegetables', 'Fruits', 'Spices'] },
  ];

  const currentMonth = new Date().getMonth() + 1;
  const relevantFestivals = upcomingFestivals
    .filter(f => f.categories.includes(category) && f.month >= currentMonth)
    .slice(0, 3);

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="seasonal-insights seasonal-insights--compact"
      >
        <div className="seasonal-insights__header">
          <CurrentSeasonIcon
            className="seasonal-insights__season-icon"
            style={{ color: currentSeasonColor }}
            size={24}
          />
          <div className="seasonal-insights__season-info">
            <h4 className="seasonal-insights__season-name">{currentSeason?.label || 'Current Season'}</h4>
            <p className="seasonal-insights__season-desc">{currentSeason?.name || 'Seasonal period'}</p>
          </div>
          <span
            className="seasonal-insights__multiplier"
            style={{ color: safeSeasonalMultiplier > 1 ? 'var(--color-success)' : 'var(--color-error)' }}
          >
            {safeSeasonalMultiplier > 1 ? '+' : ''}{Math.round((safeSeasonalMultiplier - 1) * 100)}% Demand
          </span>
        </div>
        {festivalBoost?.festival && (
          <div className="seasonal-insights__festival">
            <Sparkles className="seasonal-insights__festival-icon" size={14} />
            <span>{festivalBoost.festival} - {Math.round((festivalBoost.multiplier - 1) * 100)}% boost</span>
          </div>
        )}
        <span className="seasonal-insights__demo-badge">Simulated Demo Prediction</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="seasonal-insights"
    >
      <div className="seasonal-insights__header">
        <div className="seasonal-insights__current-season">
          <CurrentSeasonIcon
            className="seasonal-insights__season-icon"
            style={{ color: currentSeasonColor, background: `${currentSeasonColor}15` }}
            size={32}
          />
          <div className="seasonal-insights__season-detail">
            <h3 className="seasonal-insights__title">Current Season: {currentSeason?.label}</h3>
            <p className="seasonal-insights__description">{currentSeason?.name}</p>
            <p className="seasonal-insights__period">{seasonDescriptions[currentSeason?.key] || 'Seasonal information'}</p>
          </div>
          <div className="seasonal-insights__demand-indicator">
            <span className="seasonal-insights__demand-label">Demand Multiplier</span>
            <span
              className="seasonal-insights__demand-value"
              style={{ color: safeSeasonalMultiplier > 1 ? 'var(--color-success)' : safeSeasonalMultiplier < 1 ? 'var(--color-error)' : 'var(--color-text)' }}
            >
              {safeSeasonalMultiplier.toFixed(2)}x
            </span>
          </div>
        </div>

        {festivalBoost?.festival && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="seasonal-insights__active-festival"
            style={{ borderColor: 'var(--color-warning)' }}
          >
            <Sparkles className="seasonal-insights__festival-icon" size={20} style={{ color: 'var(--color-warning)' }} />
            <div className="seasonal-insights__festival-info">
              <span className="seasonal-insights__festival-name">{festivalBoost.festival} Festival Active</span>
              <span className="seasonal-insights__festival-boost">
                Demand boost: +{Math.round((festivalBoost.multiplier - 1) * 100)}%
              </span>
            </div>
          </motion.div>
        )}

      </div>

      <div className="seasonal-insights__grid">
        <div className="seasonal-insights__card seasonal-insights__card--planting">
          <div className="seasonal-insights__card-header">
            <Leaf className="seasonal-insights__card-icon" size={20} style={{ color: 'var(--color-success)' }} />
            <h4 className="seasonal-insights__card-title">Planting Guidance</h4>
          </div>
          <p className="seasonal-insights__card-text">{guidance.planting}</p>
        </div>

        <div className="seasonal-insights__card seasonal-insights__card--harvesting">
          <div className="seasonal-insights__card-header">
            <TrendingUp className="seasonal-insights__card-icon" size={20} style={{ color: 'var(--color-primary)' }} />
            <h4 className="seasonal-insights__card-title">Harvesting Focus</h4>
          </div>
          <p className="seasonal-insights__card-text">{guidance.harvesting}</p>
        </div>

        <div className="seasonal-insights__card seasonal-insights__card--care">
          <div className="seasonal-insights__card-header">
            <Info className="seasonal-insights__card-icon" size={20} style={{ color: 'var(--color-info)' }} />
            <h4 className="seasonal-insights__card-title">Care & Management</h4>
          </div>
          <p className="seasonal-insights__card-text">{guidance.care}</p>
        </div>
      </div>

      {relevantFestivals.length > 0 && (
        <div className="seasonal-insights__section">
          <h4 className="seasonal-insights__section-title">
            <Calendar className="seasonal-insights__section-icon" size={16} />
            Upcoming Festival Opportunities
          </h4>
          <div className="seasonal-insights__festival-list">
            {relevantFestivals.map((festival, index) => (
              <motion.div
                key={festival.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="seasonal-insights__festival-item"
              >
                <div className="seasonal-insights__festival-item-main">
                  <Sparkles className="seasonal-insights__festival-item-icon" size={18} style={{ color: 'var(--color-warning)' }} />
                  <div className="seasonal-insights__festival-item-info">
                    <span className="seasonal-insights__festival-item-name">{festival.name}</span>
                    <span className="seasonal-insights__festival-item-month">Month {festival.month}</span>
                  </div>
                </div>
                <div className="seasonal-insights__festival-item-boost">
                  <span className="seasonal-insights__festival-item-boost-value">+{Math.round((festival.multiplier - 1) * 100)}%</span>
                  <ArrowRight className="seasonal-insights__festival-item-arrow" size={14} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="seasonal-insights__season-calendar">
        <h4 className="seasonal-insights__section-title">
          <Calendar className="seasonal-insights__section-icon" size={16} />
          Seasonal Calendar Overview
        </h4>
        <div className="seasonal-insights__calendar-grid">
          {Object.entries(seasonDescriptions).map(([key, desc]) => (
            <div
              key={key}
              className={`seasonal-insights__calendar-season ${currentSeason?.key === key ? 'active' : ''}`}
              style={{ borderLeftColor: seasonColors[key] }}
            >
              <div className="seasonal-insights__calendar-season-header">
                {(key => {
                  const SeasonIcon = seasonIcons[key];
                  return <SeasonIcon className="seasonal-insights__calendar-season-icon" size={18} style={{ color: seasonColors[key] }} />;
                })(key)}
                <span className="seasonal-insights__calendar-season-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
              </div>
              <p className="seasonal-insights__calendar-season-desc">{desc}</p>
              {currentSeason?.key === key && (
                <span className="seasonal-insights__current-badge">Current</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="seasonal-insights__footer">
        <span className="seasonal-insights__demo-badge">
          <span className="seasonal-insights__demo-dot" /> Simulated Demo Prediction
        </span>
        {onViewDetails && (
          <button className="seasonal-insights__details-btn" onClick={onViewDetails}>
            View Detailed Forecast
            <ArrowRight size={14} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default SeasonalInsights;