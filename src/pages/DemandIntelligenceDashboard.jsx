import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Clock3,
  Info,
  Sprout,
} from 'lucide-react';
import { LoadingState } from '../components/common/LoadingState';
import CropSelector from '../components/ai/CropSelector.jsx';
import DemandRecordsManager from '../components/ai/DemandRecordsManager.jsx';
import DemandChart from '../components/ai/DemandChart.jsx';
import DemandInsights from '../components/ai/DemandInsights.jsx';
import DemandSummary from '../components/ai/DemandSummary.jsx';
import FarmerRecommendations from '../components/ai/FarmerRecommendations.jsx';
import ForecastExplanation from '../components/ai/ForecastExplanation.jsx';
import { useDemandForecast } from '../context/demandForecastState';
import { getFarmerRecommendations } from '../services/ai/demandAnalysis.js';
import { buildModelComparison, forecastWithBestModel } from '../utils/forecastModels.js';
import {
  calculateCropWiseForecasts,
  calculateDemandForecast,
} from '../services/ai/demandForecast.js';
import {
  buildForecastChartData,
  FORECAST_PERIODS,
  formatForecastDate,
} from '../utils/ai/forecastHelpers.js';
import './DemandIntelligenceDashboard.css';

const ALL_MARKETS = 'all';

function DemandIntelligenceDashboard() {
  const {
    records,
    crops,
    loading: contextLoading,
    error: contextError,
    refreshData,
    addRecord,
    updateRecord,
    removeRecord,
  } = useDemandForecast();
  const [selectedCropId, setSelectedCropId] = useState(crops[0]?.id ?? '');
  const [selectedMarket, setSelectedMarket] = useState(ALL_MARKETS);
  const [horizonDays, setHorizonDays] = useState(7);

  const selectedCrop = crops.find((crop) => crop.id === selectedCropId) ?? crops[0];
  const marketOptions = useMemo(() => [...new Set(
    records
      .filter((record) => record.cropId === selectedCropId && record.marketLocation)
      .map((record) => record.marketLocation.trim()),
  )].sort((left, right) => left.localeCompare(right)), [records, selectedCropId]);

  const calculation = useMemo(() => {
    try {
      if (!selectedCropId) {
        throw new Error('No crops are available for forecasting.');
      }
      const options = {
        cropId: selectedCropId,
        marketLocation: selectedMarket === ALL_MARKETS ? undefined : selectedMarket,
        horizonDays,
      };
      const nextForecast = calculateDemandForecast(records, options);
      const nextCropForecasts = calculateCropWiseForecasts(records, {
        marketLocation: options.marketLocation,
        horizonDays,
      });
      return {
        forecast: nextForecast,
        cropForecasts: nextCropForecasts,
        error: '',
      };
    } catch (caughtError) {
      console.error('Demand intelligence dashboard calculation failed:', caughtError);
      return {
        forecast: null,
        cropForecasts: [],
        error: 'Forecasts could not be calculated from the current demand records.',
      };
    }
  }, [records, selectedCropId, selectedMarket, horizonDays]);
  const {
    forecast: baseForecast,
    cropForecasts,
  } = calculation;

  const modelComparison = useMemo(() => buildModelComparison(
    baseForecast?.historicalObservations?.map((item) => item.demand) ?? [],
  ), [baseForecast]);
  const measuredForecast = useMemo(() => {
    if (!baseForecast || !modelComparison.bestModel) return baseForecast;
    const history = baseForecast.historicalObservations?.map((item) => item.demand) ?? [];
    const horizonWeeks = Math.max(1, Math.ceil(horizonDays / 7));
    const forecasts = forecastWithBestModel(history, modelComparison.bestModel, horizonWeeks);
    const weekly = forecasts[0] ?? null;
    const predicted = weekly === null ? null : weekly * (horizonDays / 7);
    const asOfTimestamp = new Date(`${baseForecast.asOfDate}T00:00:00Z`).getTime();
    return {
      ...baseForecast,
      predictedWeeklyDemand: weekly === null ? null : Math.round(weekly * 100) / 100,
      predictedDemand: predicted === null ? null : Math.round(predicted * 100) / 100,
      forecastSeries: forecasts.map((demand, index) => ({
        date: baseForecast.forecastSeries?.[index]?.date
          || new Date(asOfTimestamp + (index + 1) * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        demand: Math.round(demand * 100) / 100,
      })),
      explanation: {
        ...baseForecast.explanation,
        method: `Best backtested model: ${modelComparison.bestModel}. The last 25% of history was held out for MAE/MAPE comparison.`,
      },
    };
  }, [baseForecast, modelComparison, horizonDays]);
  const forecast = measuredForecast;
  const historicalChartData = useMemo(() => buildForecastChartData(forecast), [forecast]);

  const comparableForecasts = useMemo(() => {
    if (!selectedCrop?.unit) return [];
    return cropForecasts
      .filter((item) => item.status === 'ok' && item.unit === selectedCrop.unit)
      .sort((left, right) => (right.predictedDemand ?? 0) - (left.predictedDemand ?? 0));
  }, [cropForecasts, selectedCrop]);

  const recommendations = useMemo(() => getFarmerRecommendations(forecast), [forecast]);
  const lastObservation = forecast?.latestObservationDate;
  const freshnessStatus = forecast?.freshness?.status ?? 'unknown';
  const freshnessLabel = freshnessStatus.charAt(0).toUpperCase() + freshnessStatus.slice(1);
  const isLoading = contextLoading;
  const errorMessage = contextError || calculation.error;

  const handleCropChange = (event) => {
    setSelectedCropId(event.target.value);
    setSelectedMarket(ALL_MARKETS);
  };

  return (
    <div className="demand-intelligence">
      <header className="demand-intelligence__hero">
        <div className="demand-intelligence__hero-copy">
          <span className="demand-intelligence__eyebrow">
            <Sprout size={16} aria-hidden="true" />
            KisanSetu · Market planning
          </span>
          <h1>AI Demand Intelligence</h1>
          <p>Understand recent crop demand and plan supply with a transparent, rule-based forecast.</p>
          <div className="demand-intelligence__hero-tags">
            <span><span className="demand-intelligence__live-dot" /> Local demo data</span>
            <span>Rule-based forecast</span>
          </div>
        </div>
        <div className="demand-intelligence__hero-mark" aria-hidden="true">
          <BarChart3 size={34} />
          <span>DEMAND<br />OUTLOOK</span>
        </div>
      </header>

      <CropSelector
        crops={crops}
        markets={marketOptions}
        selectedCropId={selectedCropId}
        selectedMarket={selectedMarket}
        horizonDays={horizonDays}
        onCropChange={handleCropChange}
        onMarketChange={(event) => setSelectedMarket(event.target.value)}
        onHorizonChange={setHorizonDays}
        onRefresh={refreshData}
      />

      {isLoading ? (
        <div className="demand-intelligence__state-card">
          <LoadingState message="Calculating crop demand outlook..." />
        </div>
      ) : errorMessage ? (
        <div className="demand-intelligence__state-card demand-intelligence__state-card--error" role="alert">
          <AlertCircle size={22} aria-hidden="true" />
          <div>
            <strong>Forecast unavailable</strong>
            <p>{errorMessage}</p>
          </div>
          <button type="button" className="demand-intelligence__retry" onClick={refreshData}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <DemandSummary
            forecast={measuredForecast}
            horizonLabel={FORECAST_PERIODS.find((period) => period.days === horizonDays)?.label}
          />

          <section
            className={`demand-intelligence__freshness demand-intelligence__freshness--${freshnessStatus}`}
            role={freshnessStatus === 'aging' || freshnessStatus === 'stale' ? 'alert' : 'status'}
            aria-live="polite"
          >
            <div className="demand-intelligence__freshness-heading">
              <strong>Data freshness: {freshnessLabel}</strong>
              {forecast?.observationAgeDays !== null && forecast?.observationAgeDays !== undefined && (
                <span>
                  Latest observation: {formatForecastDate(lastObservation)} · {forecast.observationAgeDays} day{forecast.observationAgeDays === 1 ? '' : 's'} old
                </span>
              )}
              {forecast?.forecastDateRange ? (
                <span>
                  Forecast window: {formatForecastDate(forecast.forecastDateRange.startDate)} – {formatForecastDate(forecast.forecastDateRange.endDate)}
                </span>
              ) : (
                <span>Forecast window: unavailable</span>
              )}
            </div>
            <p>
              {freshnessStatus === 'stale'
                ? `The latest valid observation is older than ${forecast.freshness.agingThroughDays} days. The displayed forecast is a historical demo/sample outlook from the best backtested model, not a current live-market prediction.`
                : freshnessStatus === 'aging'
                  ? `The observation is older than ${forecast.freshness.freshThroughDays} days. This estimate extrapolates across the data gap and is directional only—not a reliable current-market prediction.`
                  : freshnessStatus === 'fresh'
                    ? 'The latest observation is within the freshness window. This remains a rule-based estimate from sample and browser-stored records, not a live market forecast.'
                    : 'No valid demand observation is available to determine data freshness.'}
            </p>
          </section>

          <DemandRecordsManager
            records={records}
            crops={crops}
            onAddRecord={addRecord}
            onUpdateRecord={updateRecord}
            onRemoveRecord={removeRecord}
          />

          {forecast?.observationCount === 0 && (
            <div className="demand-intelligence__empty" role="status">
              <AlertCircle size={20} aria-hidden="true" />
              <div>
                <strong>No historical demand found for this selection</strong>
                <p>Choose another market or add valid crop demand records to the local demo data.</p>
              </div>
            </div>
          )}

          <DemandChart
            forecast={measuredForecast}
            selectedCrop={selectedCrop}
            selectedCropId={selectedCropId}
            historicalChartData={historicalChartData}
            comparableForecasts={comparableForecasts}
            modelComparison={modelComparison}
          />

          <section className="demand-intelligence__model-panel">
            <div className="demand-intelligence__panel-heading">
              <div><span className="demand-intelligence__panel-kicker">BACKTEST COMPARISON</span><h2>Model comparison</h2></div>
              <span className="demand-intelligence__accuracy-badge">Forecast accuracy: {modelComparison.accuracy ?? '—'}%</span>
            </div>
            <div className="demand-intelligence__model-table-wrap">
              <table className="demand-intelligence__model-table">
                <thead><tr><th>Model</th><th>MAPE</th><th>MAE</th><th>Best</th></tr></thead>
                <tbody>{modelComparison.insufficientData ? (
                  <tr><td colSpan="4">Not enough data — at least 5 valid history points are required.</td></tr>
                ) : modelComparison.results.map((result) => (
                  <tr key={result.model}>
                    <td>{result.model}</td>
                    <td>{result.mape === null ? '—' : `${result.mape}%`}</td>
                    <td>{result.mae === null ? '—' : result.mae}</td>
                    <td>{result.model === modelComparison.bestModel ? '✓' : ''}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>

          <section className="demand-intelligence__insights-grid">
            <DemandInsights forecast={forecast} />
            <FarmerRecommendations recommendations={recommendations} />
          </section>

          <ForecastExplanation forecast={measuredForecast} />

          <footer className="demand-intelligence__metadata">
            <div>
              <Clock3 size={15} aria-hidden="true" />
              <span>Data last updated <b>{formatForecastDate(lastObservation)}</b></span>
            </div>
            <div>
              <Info size={15} aria-hidden="true" />
              <span>Source: <b>Local sample dataset + browser-stored demo records</b></span>
            </div>
          </footer>
          <p className="demand-intelligence__disclaimer">
            Demonstration forecast only. This transparent rule-based calculation is not a trained machine-learning model and does not use external AI services.
          </p>
        </>
      )}
    </div>
  );
}

export default DemandIntelligenceDashboard;
