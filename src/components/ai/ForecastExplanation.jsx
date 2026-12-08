import { Info } from 'lucide-react';
import {
  formatForecastDate,
  formatForecastNumber,
} from '../../utils/ai/forecastHelpers.js';

export default function ForecastExplanation({ forecast }) {
  const explanation = forecast?.explanation;
  const weights = explanation?.movingAverageWeights ?? [];
  const trendObservations = explanation?.trendComparison?.observations ?? [];
  const trendWindow = explanation?.trendComparison?.windowSize ?? 0;

  return (
    <section className="demand-intelligence__explanation">
      <div className="demand-intelligence__explanation-heading">
        <span className="demand-intelligence__explanation-icon"><Info size={18} aria-hidden="true" /></span>
        <div>
          <h2>Forecast explanation</h2>
          <p>{explanation?.summary}</p>
        </div>
      </div>
      <div className="demand-intelligence__explanation-details">
        <p>{explanation?.method}</p>
        <div className="demand-intelligence__explanation-metrics">
          <span>Weighted observations <b>{weights.length}</b></span>
          <span>Recent trend window <b>{trendWindow} + {trendWindow}</b></span>
          <span>Valid history <b>{forecast?.observationCount ?? 0} weeks</b></span>
        </div>
        <div className="demand-intelligence__influence-grid">
          <div>
            <strong>Weighted average inputs</strong>
            {weights.map((observation) => (
              <span key={`weighted-${observation.date}`}>
                {formatForecastDate(observation.date)}
                <b>{formatForecastNumber(observation.demand)} {forecast?.unit} · weight {observation.weight}</b>
              </span>
            ))}
            {!weights.length && <span>No valid observations</span>}
          </div>
          <div>
            <strong>Trend comparison inputs</strong>
            {trendObservations.map((observation) => (
              <span key={`trend-${observation.trendWindow}-${observation.date}`}>
                {formatForecastDate(observation.date)} · {observation.trendWindow}
                <b>{formatForecastNumber(observation.demand)} {forecast?.unit}</b>
              </span>
            ))}
            {!trendObservations.length && (
              <span>More history is needed to compare trend windows.</span>
            )}
          </div>
        </div>
        {explanation?.excludedRecordNote && (
          <p className="demand-intelligence__excluded-note">{explanation.excludedRecordNote}</p>
        )}
      </div>
    </section>
  );
}
