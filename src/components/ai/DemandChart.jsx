import {
  useMemo,
} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import {
  formatForecastAxisDate,
  formatForecastNumber,
} from '../../utils/ai/forecastHelpers.js';

function ChartTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="demand-intelligence__tooltip">
      <strong>{formatForecastAxisDate(label)}</strong>
      {payload
        .filter((entry) => Number.isFinite(entry.value))
        .map((entry) => (
          <div className="demand-intelligence__tooltip-row" key={entry.dataKey}>
            <span className="demand-intelligence__tooltip-dot" style={{ background: entry.color }} />
            <span>{entry.name}</span>
            <b>{formatForecastNumber(entry.value, 1)} {unit}</b>
          </div>
        ))}
    </div>
  );
}

function ComparisonTooltip({ active, payload }) {
  const entry = payload?.[0];
  if (!active || !entry) return null;

  return (
    <div className="demand-intelligence__tooltip">
      <strong>{entry.payload.cropName}</strong>
      <div className="demand-intelligence__tooltip-row">
        <span>Forecast demand</span>
        <b>{formatForecastNumber(entry.value, 1)} {entry.payload.unit}</b>
      </div>
      <div className="demand-intelligence__tooltip-row">
        <span>Demand status</span>
        <b>{entry.payload.classification}</b>
      </div>
    </div>
  );
}

export default function DemandChart({
  forecast,
  selectedCrop,
  selectedCropId,
  historicalChartData,
  comparableForecasts,
  modelComparison,
}) {
  const unit = forecast?.unit ?? selectedCrop?.unit ?? 'units';
  const freshnessStatus = forecast?.freshness?.status;
  const chartNote = freshnessStatus === 'stale'
    ? 'Historical sample forecast shown from the best backtested model. The latest observation is stale, so this is not a current live-market outlook.'
    : freshnessStatus === 'aging'
      ? `Forecast dates begin after ${forecast.asOfDate}. The estimate extrapolates from an observation ${forecast.observationAgeDays} days old and is directional only.`
      : forecast?.forecastDateRange
        ? `Forecast dates: ${forecast.forecastDateRange.startDate} to ${forecast.forecastDateRange.endDate}. The forecast uses the latest valid weekly observation.`
        : 'A forecast will appear when at least two valid observations are available and the latest data is not stale.';
  const backtestChartData = useMemo(() => {
    const data = historicalChartData.map((item) => ({ ...item }));
    const result = modelComparison?.bestResult;
    result?.testDates?.forEach((historyIndex, predictionIndex) => {
      if (data[historyIndex]) {
        data[historyIndex].backtestActual = result.testActuals[predictionIndex];
        data[historyIndex].backtestPredicted = result.predictions[predictionIndex];
      }
    });
    return data;
  }, [historicalChartData, modelComparison]);

  return (
    <section className="demand-intelligence__chart-grid" aria-label="Demand charts">
      <article className="demand-intelligence__panel demand-intelligence__panel--wide">
        <div className="demand-intelligence__panel-heading">
          <div>
            <span className="demand-intelligence__panel-kicker">DEMAND HISTORY</span>
            <h2>Historical vs predicted demand</h2>
            <p>{forecast?.cropName ?? selectedCrop?.name} · Weekly demand rate ({unit})</p>
          </div>
          {forecast?.demandTrend && (
            <span className={`demand-intelligence__trend-badge demand-intelligence__trend-badge--${forecast.demandTrend}`}>
              {forecast.demandTrend.replace('_', ' ')}
            </span>
          )}
        </div>
        {historicalChartData.length ? (
          <div className="demand-intelligence__chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={backtestChartData} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="4 5" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatForecastAxisDate}
                  tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--color-border)' }}
                  minTickGap={24}
                />
                <YAxis
                  tickFormatter={(value) => formatForecastNumber(value)}
                  tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                />
                <Tooltip content={<ChartTooltip unit={unit} />} />
                <Legend verticalAlign="top" align="right" height={30} />
                <Line
                  type="monotone"
                  name="Historical"
                  dataKey="historicalDemand"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: 'var(--color-surface)', strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  name="Backtest actual"
                  dataKey="backtestActual"
                  stroke="#64748b"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  name="Best model predicted"
                  dataKey="backtestPredicted"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  name="Rule-based forecast"
                  dataKey="predictedDemand"
                  stroke="var(--color-accent)"
                  strokeWidth={2.5}
                  strokeDasharray="6 5"
                  dot={{ r: 3, fill: 'var(--color-surface)', strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="demand-intelligence__chart-empty">
            <BarChart3 size={28} aria-hidden="true" />
            <span>Historical observations will appear here when available.</span>
          </div>
        )}
        <p className="demand-intelligence__chart-note">
          {chartNote} {forecast?.horizonDays === 30 && forecast?.forecastDateRange
            ? 'Values are shown as weekly demand rates.'
            : ''}
        </p>
      </article>

      <article className="demand-intelligence__panel">
        <div className="demand-intelligence__panel-heading">
          <div>
            <span className="demand-intelligence__panel-kicker">CROP OUTLOOK</span>
            <h2>Crop-wise demand comparison</h2>
            <p>Same-unit comparison · {selectedCrop?.unit ?? 'units'}</p>
          </div>
        </div>
        {comparableForecasts.length ? (
          <div className="demand-intelligence__chart demand-intelligence__chart--comparison">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparableForecasts}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="4 5" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(value) => formatForecastNumber(value)}
                  tick={{ fill: 'var(--color-chart-axis)', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="cropName"
                  width={72}
                  tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ComparisonTooltip />} cursor={{ fill: 'var(--color-primary-bg)' }} />
                <Bar dataKey="predictedDemand" name="Predicted demand" radius={[0, 5, 5, 0]} barSize={18}>
                  {comparableForecasts.map((item) => (
                    <Cell
                      key={item.cropId}
                      fill={item.cropId === selectedCropId
                        ? 'var(--color-primary)'
                        : 'var(--color-secondary)'}
                      fillOpacity={item.cropId === selectedCropId ? 1 : 0.72}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="demand-intelligence__chart-empty demand-intelligence__chart-empty--compact">
            <BarChart3 size={28} aria-hidden="true" />
            <span>No comparable crop records for this market and unit.</span>
          </div>
        )}
        <p className="demand-intelligence__chart-note">
          Forecast totals use the selected period. Crops with different units are not mixed.
        </p>
      </article>
    </section>
  );
}
