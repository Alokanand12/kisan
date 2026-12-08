import { CalendarDays, MapPin, RefreshCw, Sprout } from 'lucide-react';
import { FORECAST_PERIODS } from '../../utils/ai/forecastHelpers.js';

export default function CropSelector({
  crops,
  markets,
  selectedCropId,
  selectedMarket,
  horizonDays,
  onCropChange,
  onMarketChange,
  onHorizonChange,
  onRefresh,
}) {
  return (
    <section className="demand-intelligence__filters" aria-label="Forecast filters">
      <label className="demand-intelligence__filter">
        <span><Sprout size={15} aria-hidden="true" /> Crop</span>
        <select value={selectedCropId} onChange={onCropChange} aria-label="Select crop">
          {crops.map((crop) => (
            <option value={crop.id} key={crop.id}>{crop.name}</option>
          ))}
        </select>
      </label>

      <label className="demand-intelligence__filter">
        <span><MapPin size={15} aria-hidden="true" /> Market / location</span>
        <select
          value={selectedMarket}
          onChange={onMarketChange}
          aria-label="Select market or location"
        >
          <option value="all">All markets</option>
          {markets.map((market) => (
            <option value={market} key={market}>{market}</option>
          ))}
        </select>
      </label>

      <fieldset className="demand-intelligence__period-filter">
        <legend><CalendarDays size={15} aria-hidden="true" /> Forecast period</legend>
        <div className="demand-intelligence__period-options">
          {FORECAST_PERIODS.map((period) => (
            <button
              type="button"
              key={period.days}
              className={horizonDays === period.days
                ? 'demand-intelligence__period-button demand-intelligence__period-button--active'
                : 'demand-intelligence__period-button'}
              aria-pressed={horizonDays === period.days}
              onClick={() => onHorizonChange(period.days)}
            >
              {period.label}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        className="demand-intelligence__refresh"
        onClick={onRefresh}
        aria-label="Refresh demand data"
        title="Refresh local demand data"
      >
        <RefreshCw size={17} aria-hidden="true" />
        <span>Refresh</span>
      </button>
    </section>
  );
}
