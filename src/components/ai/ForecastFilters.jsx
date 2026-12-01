import React from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  X,
  RotateCcw,
  Sun,
  CloudRain,
  Leaf,
  Sparkles,
  Tag,
  AlertTriangle,
} from 'lucide-react';
import '../../styles/variables.css';

/**
 * ForecastFilters - Filter controls for demand/price forecast charts
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const ForecastFilters = ({
  timeRange,
  onTimeRangeChange,
  season,
  onSeasonChange,
  category,
  onCategoryChange,
  showSeasonal = true,
  showCategory = true,
  showAdvanced = false,
  onAdvancedToggle,
  compact = false,
  forecastType = 'demand', // 'demand' | 'price'
}) => {
  const timeRanges = [
    { value: '3m', label: '3 Months' },
    { value: '6m', label: '6 Months' },
    { value: '12m', label: '12 Months' },
    { value: 'all', label: 'All Sample Data (12 months)' },
  ];

  const seasons = [
    { value: 'all', label: 'All Seasons' },
    { value: 'kharif', label: 'Kharif (Monsoon)', icon: CloudRain },
    { value: 'rabi', label: 'Rabi (Winter)', icon: Leaf },
    { value: 'zaid', label: 'Zaid (Summer)', icon: Sun },
  ];

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'Vegetables', label: 'Vegetables' },
    { value: 'Fruits', label: 'Fruits' },
    { value: 'Grains', label: 'Grains' },
    { value: 'Pulses', label: 'Pulses' },
    { value: 'Spices', label: 'Spices' },
    { value: 'Dairy', label: 'Dairy' },
  ];

  const getSeasonIcon = (seasonValue) => {
    const icons = { kharif: CloudRain, rabi: Leaf, zaid: Sun };
    return icons[seasonValue] || Calendar;
  };

  const Select = ({ id, value, onChange, options, placeholder, icon: Icon, className = '', style = {}, disabled = false }) => (
    <div className={`forecast-filters__select-wrapper ${className}`} style={style}>
      {Icon && <Icon className="forecast-filters__select-icon" size={16} />}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="forecast-filters__select"
        disabled={disabled}
        aria-label={placeholder}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="forecast-filters__chevron" size={14} />
    </div>
  );

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        className="forecast-filters forecast-filters--compact"
      >
        <div className="forecast-filters__row">
          <Select
            value={timeRange}
            onChange={onTimeRangeChange}
            options={timeRanges}
            placeholder="Time Range"
            icon={Calendar}
            className="forecast-filters__select--time"
          />
          {showSeasonal && (
            <Select
              value={season}
              onChange={onSeasonChange}
              options={seasons}
              placeholder="Season"
              icon={getSeasonIcon(season)}
              className="forecast-filters__select--season"
            />
          )}
          {showCategory && (
            <Select
              value={category}
              onChange={onCategoryChange}
              options={categories}
              placeholder="Category"
              icon={Tag}
              className="forecast-filters__select--category"
            />
          )}
          <span className="forecast-filters__demo-badge">Simulated Demo Prediction</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="forecast-filters"
    >
      <div className="forecast-filters__header">
        <h4 className="forecast-filters__title">
          <Calendar className="forecast-filters__title-icon" size={18} />
          Forecast Filters
        </h4>
        {onAdvancedToggle && (
          <button
            className="forecast-filters__advanced-toggle"
            onClick={onAdvancedToggle}
            aria-expanded={showAdvanced}
          >
            {showAdvanced ? <RotateCcw size={16} /> : <Sparkles size={16} />}
            <span>{showAdvanced ? 'Hide Advanced' : 'Advanced'}</span>
          </button>
        )}
      </div>

      <div className="forecast-filters__main">
        <div className="forecast-filters__group">
          <label className="forecast-filters__label" htmlFor="timeRange">Time Range</label>
          <Select
            id="timeRange"
            value={timeRange}
            onChange={onTimeRangeChange}
            options={timeRanges}
            placeholder="Select time range"
            icon={Calendar}
          />
        </div>

        {showSeasonal && (
          <div className="forecast-filters__group">
            <label className="forecast-filters__label" htmlFor="season">Season</label>
            <Select
              id="season"
              value={season}
              onChange={onSeasonChange}
              options={seasons}
              placeholder="Select season"
              icon={getSeasonIcon(season)}
            />
          </div>
        )}

        {showCategory && (
          <div className="forecast-filters__group">
            <label className="forecast-filters__label" htmlFor="category">Category</label>
            <Select
              id="category"
              value={category}
              onChange={onCategoryChange}
              options={categories}
              placeholder="Select category"
              icon={Tag}
            />
          </div>
        )}
      </div>

      {showAdvanced && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="forecast-filters__advanced"
        >
          <div className="forecast-filters__divider" />
          <h5 className="forecast-filters__advanced-title">Advanced Options</h5>
          <div className="forecast-filters__advanced-grid">
            <div className="forecast-filters__advanced-item">
              <label className="forecast-filters__checkbox">
                <input
                  type="checkbox"
                  defaultChecked={true}
                  disabled
                />
                <span className="forecast-filters__checkbox-mark" />
                <span>Show Confidence Intervals</span>
              </label>
              <span className="forecast-filters__info" title="Display prediction confidence ranges">i</span>
            </div>
            <div className="forecast-filters__advanced-item">
              <label className="forecast-filters__checkbox">
                <input
                  type="checkbox"
                  defaultChecked={true}
                  disabled
                />
                <span className="forecast-filters__checkbox-mark" />
                <span>Include Festival Boosts</span>
              </label>
              <span className="forecast-filters__info" title="Apply festival demand multipliers">i</span>
            </div>
            <div className="forecast-filters__advanced-item">
              <label className="forecast-filters__checkbox">
                <input
                  type="checkbox"
                  defaultChecked={false}
                  disabled
                />
                <span className="forecast-filters__checkbox-mark" />
                <span>Show Seasonal Baseline</span>
              </label>
              <span className="forecast-filters__info" title="Compare against seasonal averages">i</span>
            </div>
            <div className="forecast-filters__advanced-item">
              <label className="forecast-filters__checkbox">
                <input
                  type="checkbox"
                  defaultChecked={false}
                  disabled
                />
                <span className="forecast-filters__checkbox-mark" />
                <span>Highlight Anomalies</span>
              </label>
              <span className="forecast-filters__info" title="Mark unusual demand/price spikes">i</span>
            </div>
          </div>

          <div className="forecast-filters__legend">
            <span className="forecast-filters__legend-item">
              <span className="forecast-filters__legend-color forecast-filters__legend-color--historical" />
              Historical Data
            </span>
            <span className="forecast-filters__legend-item">
              <span className="forecast-filters__legend-color forecast-filters__legend-color--forecast" />
              Forecast
            </span>
            <span className="forecast-filters__legend-item">
              <span className="forecast-filters__legend-color forecast-filters__legend-color--confidence" />
              Confidence Range
            </span>
          </div>
        </motion.div>
      )}

      <div className="forecast-filters__footer">
        <span className="forecast-filters__demo-badge">
          <span className="forecast-filters__demo-dot" /> Simulated Demo Prediction
        </span>
        <span className="forecast-filters__disclaimer">
          {forecastType === 'demand' ? 'Demand' : 'Price'} forecasts are AI-simulated for demonstration purposes
        </span>
      </div>
    </motion.div>
  );
};

export default ForecastFilters;