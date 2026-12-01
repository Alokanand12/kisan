import React, { useId } from 'react';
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
  Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Info, AlertTriangle } from 'lucide-react';
import '../../styles/variables.css';

/**
 * DemandForecastChart - Visualizes historical demand and forecasted demand with confidence intervals
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const DemandForecastChart = ({
  data,
  historicalData = [],
  forecastData = [],
  productName = 'Product',
  unit = 'kg',
  height = 300,
  showConfidenceInterval = true,
  compact = false,
}) => {
  const gradientId = `demand-confidence-${useId().replace(/:/g, '')}`;
  const productData = Array.isArray(data) ? data[0] : data?.products?.[0];
  const chartHistoricalData = historicalData.length
    ? historicalData
    : productData?.historicalDemand || data?.historicalData || [];
  const chartForecastData = forecastData.length
    ? forecastData
    : productData?.forecast || data?.forecastData || [];
  const chartProductName = productName === 'Product' ? productData?.productName || productName : productName;
  const chartUnit = unit === 'kg' ? productData?.unit || unit : unit;
  const combinedData = [
    ...chartHistoricalData.map(d => ({ ...d, type: 'historical' })),
    ...chartForecastData.map(d => ({ ...d, type: 'forecast' })),
  ];

  if (combinedData.length === 0) {
    return (
      <div className="demand-forecast-chart__empty" style={{ height }}>
        <Info className="demand-forecast-chart__empty-icon" size={48} />
        <p>No demand data available for {chartProductName}</p>
        <span className="demand-forecast-chart__demo-badge">Simulated Demo Prediction</span>
      </div>
    );
  }

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'rising': return <TrendingUp className="demand-forecast-chart__trend-icon demand-forecast-chart__trend-icon--up" size={14} />;
      case 'falling': return <TrendingDown className="demand-forecast-chart__trend-icon demand-forecast-chart__trend-icon--down" size={14} />;
      default: return <Minus className="demand-forecast-chart__trend-icon demand-forecast-chart__trend-icon--stable" size={14} />;
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    const historical = payload.find(p => p.payload?.type === 'historical');
    const forecast = payload.find(p => p.payload?.type === 'forecast');

    return (
      <div className="demand-forecast-chart__tooltip">
        <div className="demand-forecast-chart__tooltip-header">{label}</div>
        {historical && (
          <div className="demand-forecast-chart__tooltip-row demand-forecast-chart__tooltip-row--historical">
            <span className="demand-forecast-chart__tooltip-label">Historical Sample:</span>
            <span className="demand-forecast-chart__tooltip-value">{historical.value?.toLocaleString()} {chartUnit}</span>
          </div>
        )}
        {forecast && (
          <>
            <div className="demand-forecast-chart__tooltip-row demand-forecast-chart__tooltip-row--forecast">
              <span className="demand-forecast-chart__tooltip-label">Illustrative Forecast:</span>
              <span className="demand-forecast-chart__tooltip-value">{forecast.payload.predictedDemand?.toLocaleString()} {chartUnit}</span>
            </div>
            {showConfidenceInterval && forecast.payload.lowerBound !== undefined && (
              <div className="demand-forecast-chart__tooltip-row demand-forecast-chart__tooltip-row--confidence">
                <span className="demand-forecast-chart__tooltip-label">Confidence Range:</span>
                <span className="demand-forecast-chart__tooltip-value">
                  {forecast.payload.lowerBound?.toLocaleString()} - {forecast.payload.upperBound?.toLocaleString()} {chartUnit}
                </span>
              </div>
            )}
            <div className="demand-forecast-chart__tooltip-row">
              <span className="demand-forecast-chart__tooltip-label">Confidence:</span>
              <span className="demand-forecast-chart__tooltip-value">{forecast.payload.confidence}%</span>
            </div>
            {forecast.payload.drivers && (
              <div className="demand-forecast-chart__tooltip-row">
                <span className="demand-forecast-chart__tooltip-label">Drivers:</span>
                <span className="demand-forecast-chart__tooltip-value">{forecast.payload.drivers.join(', ')}</span>
              </div>
            )}
            <div className="demand-forecast-chart__tooltip-row">
              <span className="demand-forecast-chart__tooltip-label">Trend:</span>
              <span className="demand-forecast-chart__tooltip-value">
                {getTrendIcon(forecast.payload.trend)} {forecast.payload.trend}
              </span>
            </div>
          </>
        )}
        <div className="demand-forecast-chart__demo-badge demand-forecast-chart__tooltip-badge">Simulated Demo Prediction</div>
      </div>
    );
  };

  const confidenceAreaData = chartForecastData.map(d => ({
    monthName: d.monthName,
    lower: d.lowerBound,
    upper: d.upperBound,
  }));

  return (
    <div className="demand-forecast-chart" style={{ height }}>
      <div className="demand-forecast-chart__header">
        <h3 className="demand-forecast-chart__title">        {chartProductName} Demand Forecast</h3>
        <span className="demand-forecast-chart__demo-badge">Simulated Demo Prediction</span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        {showConfidenceInterval && chartForecastData.length > 0 && (
          <AreaChart data={confidenceAreaData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.15} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="demand-forecast-chart__grid" />
            <XAxis
              dataKey="monthName"
              className="demand-forecast-chart__axis"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis
              className="demand-forecast-chart__axis"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={{ stroke: 'var(--color-border)' }}
            />
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill={`url(#${gradientId})`}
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
          <CartesianGrid strokeDasharray="3 3" className="demand-forecast-chart__grid" />
          <XAxis
            dataKey="monthName"
            className="demand-forecast-chart__axis"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={{ stroke: 'var(--color-border)' }}
          />
          <YAxis
            className="demand-forecast-chart__axis"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={{ stroke: 'var(--color-border)' }}
            label={{ value: `Demand (${chartUnit})`, angle: -90, position: 'insideLeft', fill: 'var(--color-text-muted)', fontSize: 11, dy: -40 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: 20 }}
            iconType="circle"
            formatter={(value) => value === 'historical' ? 'Historical Sample' : 'Illustrative Forecast'}
          />
          <Line
            type="monotone"
            dataKey="demand"
            name="historical"
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            dot={{ r: 4, strokeWidth: 2, fill: 'var(--color-bg)', stroke: 'var(--color-primary)' }}
            activeDot={{ r: 6, strokeWidth: 2 }}
            connectNulls={true}
          />
          <Line
            type="monotone"
            dataKey="predictedDemand"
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

      <div className="demand-forecast-chart__legend">
        <div className="demand-forecast-chart__legend-item">
          <span className="demand-forecast-chart__legend-dot" style={{ background: 'var(--color-primary)' }} />
          <span>Historical Sample</span>
        </div>
        <div className="demand-forecast-chart__legend-item">
          <span className="demand-forecast-chart__legend-dot demand-forecast-chart__legend-dot--dashed" style={{ borderColor: 'var(--color-warning)' }} />
          <span>Illustrative Forecast</span>
        </div>
        {showConfidenceInterval && (
          <div className="demand-forecast-chart__legend-item">
            <span className="demand-forecast-chart__legend-dot demand-forecast-chart__legend-dot--area" style={{ background: 'var(--color-primary)', opacity: 0.15 }} />
            <span>Confidence Interval</span>
          </div>
        )}
      </div>

      {chartForecastData.length > 0 && !compact && (
        <div className="demand-forecast-chart__summary">
      {chartForecastData.slice(0, 3).map((forecast) => (
            <div key={`summary-${forecast.monthName}`} className="demand-forecast-chart__summary-item">
              <span className="demand-forecast-chart__summary-month">{forecast.monthName}</span>
              <span className="demand-forecast-chart__summary-value">{forecast.predictedDemand?.toLocaleString()} {chartUnit}</span>
              <span className="demand-forecast-chart__summary-confidence">{forecast.confidence}% conf.</span>
              <span className="demand-forecast-chart__summary-trend">{getTrendIcon(forecast.trend)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DemandForecastChart;