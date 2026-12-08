import { Info, Minus, TrendingDown, TrendingUp } from 'lucide-react';

const TRENDS = [
  { id: 'increasing', label: 'Increasing', Icon: TrendingUp },
  { id: 'stable', label: 'Stable', Icon: Minus },
  { id: 'decreasing', label: 'Decreasing', Icon: TrendingDown },
];

export default function DemandInsights({ forecast }) {
  return (
    <article className="demand-intelligence__panel demand-intelligence__trend-panel">
      <div className="demand-intelligence__panel-heading">
        <div>
          <span className="demand-intelligence__panel-kicker">TREND SIGNAL</span>
          <h2>Demand trend indicators</h2>
          <p>Based on recent and preceding historical windows</p>
        </div>
      </div>
      <div className="demand-intelligence__trend-list">
        {TRENDS.map(({ id, label, Icon }) => (
          <div
            className={`demand-intelligence__trend-option demand-intelligence__trend-option--${id}${forecast?.demandTrend === id ? ' demand-intelligence__trend-option--active' : ''}`}
            key={id}
            aria-current={forecast?.demandTrend === id ? 'true' : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            {forecast?.demandTrend === id && <b>Current</b>}
          </div>
        ))}
      </div>
      {forecast?.status === 'insufficient_data' && (
        <p className="demand-intelligence__inline-note">
          <Info size={14} aria-hidden="true" />
          Add more valid observations to identify a trend.
        </p>
      )}
    </article>
  );
}
