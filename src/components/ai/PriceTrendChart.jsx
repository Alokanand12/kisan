import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, DollarSign, AlertTriangle, Info } from 'lucide-react';
import '../../styles/variables.css';

/**
 * PriceTrendChart - Visualizes historical prices and forecasted prices with confidence intervals
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const PriceTrendChart = ({
  historicalData = [],
  forecastData = [],
  productName = 'Product',
  unit = 'kg',
  currency = '₹',
  height = 300,
  showConfidenceInterval = true,
  compact = false,
  currentPrice = null,
}) => {
  const combinedData = [
    ...historicalData.map(d => ({
      monthName: d.monthName,
      price: d.avgPrice,
      min: d.minPrice,
      max: d.maxPrice,
      type: 'historical',
    })),
    ...forecastData.map(d => ({
      monthName: d.monthName,
      price: d.predictedPrice,
      min: d.lowerBound,
      max: d.upperBound,
      type: 'forecast',
      confidence: d.confidence,
      trend: d.trend,
      changePct: d.changePct,
    })),
  ];

  if (combinedData.length === 0) {
    return (
      <div className="price-trend-chart__empty" style={{ height }}>
        <Info className="price-trend-chart__empty-icon" size={48} />
        <p>No price data available for {productName}</p>
        <span className="price-trend-chart__demo-badge">Simulated Demo Prediction</span>
      </div>
    );
  }

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'rising': return <TrendingUp className="price-trend-chart__trend-icon price-trend-chart__trend-icon--up" size={14} />;
      case 'falling': return <TrendingDown className="price-trend-chart__trend-icon price-trend-chart__trend-icon--down" size={14} />;
      default: return <Minus className="price-trend-chart__trend-icon price-trend-chart__trend-icon--stable" size={14} />;
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'rising': return 'var(--color-error)';
      case 'falling': return 'var(--color-success)';
      default: return 'var(--color-text-muted)';
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    const historical = payload.find(p => p.payload?.type === 'historical');
    const forecast = payload.find(p => p.payload?.type === 'forecast');

    return (
      <div className="price-trend-chart__tooltip">
        <div className="price-trend-chart__tooltip-header">{label}</div>
        {historical && (
          <div className="price-trend-chart__tooltip-row price-trend-chart__tooltip-row--historical">
            <span className="price-trend-chart__tooltip-label">Actual Price:</span>
            <span className="price-trend-chart__tooltip-value">{currency}{historical.value?.toLocaleString()}/{unit}</span>
          </div>
        )}
        {historical && historical.payload.min !== undefined && (
          <div className="price-trend-chart__tooltip-row">
            <span className="price-trend-chart__tooltip-label">Range:</span>
            <span className="price-trend-chart__tooltip-value">{currency}{historical.payload.min?.toLocaleString()} - {currency}{historical.payload.max?.toLocaleString()}/{unit}</span>
          </div>
        )}
        {forecast && (
          <>
            <div className="price-trend-chart__tooltip-row price-trend-chart__tooltip-row--forecast">
              <span className="price-trend-chart__tooltip-label">Predicted Price:</span>
              <span className="price-trend-chart__tooltip-value">{currency}{forecast.payload.price?.toLocaleString()}/{unit}</span>
            </div>
            {showConfidenceInterval && forecast.payload.min !== undefined && (
              <div className="price-trend-chart__tooltip-row price-trend-chart__tooltip-row--confidence">
                <span className="price-trend-chart__tooltip-label">Confidence Range:</span>
                <span className="price-trend-chart__tooltip-value">
                  {currency}{forecast.payload.min?.toLocaleString()} - {currency}{forecast.payload.max?.toLocaleString()}/{unit}
                </span>
              </div>
            )}
            <div className="price-trend-chart__tooltip-row">
              <span className="price-trend-chart__tooltip-label">Confidence:</span>
              <span className="price-trend-chart__tooltip-value">{forecast.payload.confidence}%</span>
            </div>
            {forecast.payload.changePct !== undefined && (
              <div className="price-trend-chart__tooltip-row">
                <span className="price-trend-chart__tooltip-label">MoM Change:</span>
                <span className="price-trend-chart__tooltip-value" style={{ color: getTrendColor(forecast.payload.trend) }}>
                  {forecast.payload.changePct >= 0 ? '+' : ''}{forecast.payload.changePct}%
                </span>
              </div>
            )}
            {forecast.payload.drivers && (
              <div className="price-trend-chart__tooltip-row">
                <span className="price-trend-chart__tooltip-label">Drivers:</span>
                <span className="price-trend-chart__tooltip-value">{forecast.payload.drivers.join(', ')}</span>
              </div>
            )}
            <div className="price-trend-chart__tooltip-row">
              <span className="price-trend-chart__tooltip-label">Trend:</span>
              <span className="price-trend-chart__tooltip-value" style={{ color: getTrendColor(forecast.payload.trend) }}>
                {getTrendIcon(forecast.payload.trend)} {forecast.payload.trend}
              </span>
            </div>
          </>
        )}
        <div className="price-trend-chart__demo-badge price-trend-chart__tooltip-badge">Simulated Demo Prediction</div>
      </div>
    );
  };

  const confidenceAreaData = forecastData.map(d => ({
    monthName: d.monthName,
    lower: d.lowerBound,
    upper: d.upperBound,
  }));

  const maxPrice = Math.max(
    ...historicalData.map(d => d.maxPrice || 0),
    ...forecastData.map(d => d.upperBound || 0)
  );
  const allMinPrices = [
    ...historicalData.map(d => d.minPrice).filter(v => v !== undefined && v !== null),
    ...forecastData.map(d => d.lowerBound).filter(v => v !== undefined && v !== null)
  ];
  const minPrice = allMinPrices.length > 0 ? Math.min(...allMinPrices) : 0;

  return (
    <div className="price-trend-chart" style={{ height }}>
      <div className="price-trend-chart__header">
        <h3 className="price-trend-chart__title">
          <DollarSign className="price-trend-chart__title-icon" size={18} />
          {productName} Price Trend
        </h3>
        <span className="price-trend-chart__demo-badge">Simulated Demo Prediction</span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        {showConfidenceInterval && forecastData.length > 0 && (
          <AreaChart data={confidenceAreaData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="priceConfidenceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-warning)" stopOpacity={0.12} />
                <stop offset="95%" stopColor="var(--color-warning)" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="price-trend-chart__grid" />
            <XAxis
              dataKey="monthName"
              className="price-trend-chart__axis"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis
              className="price-trend-chart__axis"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11, formatter: val => `${currency}${val.toLocaleString()}` }}
              axisLine={false}
              tickLine={{ stroke: 'var(--color-border)' }}
            />
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill="url(#priceConfidenceGradient)"
              fillOpacity={1}
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="none"
              fill="var(--color-bg)"
            />
          </AreaChart>
        )}

        <LineChart data={combinedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="price-trend-chart__grid" />
          <XAxis
            dataKey="monthName"
            className="price-trend-chart__axis"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--color-border)' }}
          />
          <YAxis
            className="price-trend-chart__axis"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11, formatter: val => `${currency}${val.toLocaleString()}` }}
            axisLine={false}
            tickLine={{ stroke: 'var(--color-border)' }}
            label={{ value: `Price (${currency}/${unit})`, angle: -90, position: 'insideLeft', fill: 'var(--color-text-muted)', fontSize: 11, dy: -40 }}
            domain={[minPrice * 0.9, maxPrice * 1.1]}
          />
          {currentPrice && (
            <ReferenceLine
              y={currentPrice}
              stroke="var(--color-primary)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{ value: `Current: ${currency}${currentPrice}`, position: 'right', fill: 'var(--color-primary)', fontSize: 10 }}
            />
          )}
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: 20 }}
            iconType="circle"
            formatter={(value) => value === 'historical' ? 'Actual Price' : 'Forecast Price'}
          />
          <Line
            type="monotone"
            dataKey="price"
            name="historical"
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            dot={{ r: 4, strokeWidth: 2, fill: 'var(--color-bg)', stroke: 'var(--color-primary)' }}
            activeDot={{ r: 6, strokeWidth: 2 }}
            connectNulls={true}
          />
          <Line
            type="monotone"
            dataKey="price"
            name="forecast"
            stroke="var(--color-warning)"
            strokeWidth={2.5}
            strokeDasharray="5 5"
            dot={{ r: 4, strokeWidth: 2, fill: 'var(--color-bg)', stroke: 'var(--color-warning)' }}
            activeDot={{ r: 6, strokeWidth: 2 }}
            connectNulls={true}
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="price-trend-chart__legend">
        <div className="price-trend-chart__legend-item">
          <span className="price-trend-chart__legend-dot" style={{ background: 'var(--color-primary)' }} />
          <span>Actual Price</span>
        </div>
        <div className="price-trend-chart__legend-item">
          <span className="price-trend-chart__legend-dot price-trend-chart__legend-dot--dashed" style={{ borderColor: 'var(--color-warning)' }} />
          <span>Forecast Price</span>
        </div>
        {showConfidenceInterval && (
          <div className="price-trend-chart__legend-item">
            <span className="price-trend-chart__legend-dot price-trend-chart__legend-dot--area" style={{ background: 'var(--color-warning)', opacity: 0.12 }} />
            <span>Confidence Interval</span>
          </div>
        )}
        {currentPrice && (
          <div className="price-trend-chart__legend-item">
            <span className="price-trend-chart__legend-dot price-trend-chart__legend-dot--dashed" style={{ borderColor: 'var(--color-primary)' }} />
            <span>Current Price</span>
          </div>
        )}
      </div>

      {forecastData.length > 0 && !compact && (
        <div className="price-trend-chart__summary">
          {forecastData.slice(0, 3).map((forecast) => (
            <div key={`summary-${forecast.monthName}`} className="price-trend-chart__summary-item">
              <span className="price-trend-chart__summary-month">{forecast.monthName}</span>
              <span className="price-trend-chart__summary-value">{currency}{forecast.predictedPrice?.toLocaleString()}/{unit}</span>
              <span className="price-trend-chart__summary-change" style={{ color: getTrendColor(forecast.trend) }}>
                {getTrendIcon(forecast.trend)}
                {forecast.changePct >= 0 ? '+' : ''}{forecast.changePct}%
              </span>
              <span className="price-trend-chart__summary-confidence">{forecast.confidence}% conf.</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PriceTrendChart;