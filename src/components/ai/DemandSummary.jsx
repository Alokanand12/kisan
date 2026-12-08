import { BarChart3, CheckCircle2, Info, TrendingUp } from 'lucide-react';
import {
  formatForecastGrowth,
  formatForecastNumber,
} from '../../utils/ai/forecastHelpers.js';

export default function DemandSummary({ forecast, horizonLabel }) {
  const freshnessStatus = forecast?.freshness?.status;
  const classification = freshnessStatus === 'stale'
    ? 'Forecast withheld'
    : forecast?.classification ?? 'Insufficient data';
  const statusClass = classification === 'Insufficient data'
    ? 'insufficient'
    : freshnessStatus === 'stale'
      ? 'insufficient'
      : classification.toLowerCase();
  const predictedDemand = forecast?.predictedDemand;
  const confidenceValue = freshnessStatus === 'stale'
    ? '—'
    : freshnessStatus === 'aging'
      ? 'Low'
      : `${forecast?.confidence?.score ?? 0}%`;
  const confidenceLevel = freshnessStatus === 'stale'
    ? 'Unavailable'
    : freshnessStatus === 'aging'
      ? 'Age-limited'
      : forecast?.confidence?.level ?? 'Low';

  return (
    <section className="demand-intelligence__summary-grid" aria-label="Forecast summary">
      <article className="demand-intelligence__summary-card">
        <span className="demand-intelligence__summary-icon demand-intelligence__summary-icon--green">
          <BarChart3 size={18} aria-hidden="true" />
        </span>
        <span className="demand-intelligence__summary-label">Predicted demand</span>
        <strong className="demand-intelligence__summary-value">
          {predictedDemand === null || predictedDemand === undefined
            ? '—'
            : formatForecastNumber(predictedDemand, 1)}
          {predictedDemand !== null && predictedDemand !== undefined && (
            <small> {forecast.unit}</small>
          )}
        </strong>
        <span className="demand-intelligence__summary-footnote">{horizonLabel}</span>
      </article>

      <article className="demand-intelligence__summary-card">
        <span className="demand-intelligence__summary-icon demand-intelligence__summary-icon--amber">
          <TrendingUp size={18} aria-hidden="true" />
        </span>
        <span className="demand-intelligence__summary-label">Demand growth</span>
        <strong className={`demand-intelligence__summary-value ${forecast?.demandGrowthPercentage > 0
          ? 'demand-intelligence__value--up'
          : forecast?.demandGrowthPercentage < 0
            ? 'demand-intelligence__value--down'
            : ''}`}
        >
          {formatForecastGrowth(forecast?.demandGrowthPercentage)}
        </strong>
        <span className="demand-intelligence__summary-footnote">Recent vs previous observations</span>
      </article>

      <article className="demand-intelligence__summary-card">
        <span className="demand-intelligence__summary-icon demand-intelligence__summary-icon--blue">
          <CheckCircle2 size={18} aria-hidden="true" />
        </span>
        <span className="demand-intelligence__summary-label">Demand status</span>
        <strong className={`demand-intelligence__status-value demand-intelligence__status-value--${statusClass}`}>
          {classification}
        </strong>
        <span className="demand-intelligence__summary-footnote">Compared with historical average</span>
      </article>

      <article className="demand-intelligence__summary-card">
        <span className="demand-intelligence__summary-icon demand-intelligence__summary-icon--violet">
          <Info size={18} aria-hidden="true" />
        </span>
        <span className="demand-intelligence__summary-label">Forecast confidence</span>
        <strong className="demand-intelligence__summary-value">
          {confidenceValue}
          <small> {confidenceLevel}</small>
        </strong>
        <span className="demand-intelligence__summary-footnote">
          Quantity · recency · completeness
        </span>
      </article>
    </section>
  );
}
