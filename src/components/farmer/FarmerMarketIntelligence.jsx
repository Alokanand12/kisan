import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  IndianRupee,
  Lightbulb,
  MapPin,
  PackageCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMAND_FORECAST_CROPS } from '../../data/ai/cropDemandData.js';
import { MARKET_DEMAND_RECORDS } from '../../data/ai/marketDemandData.js';
import { calculateFarmerEarnings, buildMarketCropAnalysis } from '../../services/ai/marketIntelligence.js';
import { getStorageItem, setStorageItem } from '../../utils/storage.js';
import { getAllDemandRecords } from '../../services/demandForecastDataService.js';
import { getBestModelForecastForCrop } from '../../utils/forecastModels.js';
import './FarmerMarketIntelligence.css';

const DEFAULT_COSTS = {
  productionCost: '600',
  mandiTransportationCost: '150',
  mandiPackagingCost: '80',
  directBuyerTransportationCost: '250',
  directBuyerPackagingCost: '100',
};

function getPreferencesKey(farmerId) {
  return `kisansetu_farmer_market_intelligence:${farmerId || 'demo'}`;
}

function getSavedScenario(farmerId, marketAnalysis) {
  const saved = getStorageItem(getPreferencesKey(farmerId), null);
  const selectedCropId = DEMAND_FORECAST_CROPS.some((crop) => crop.id === saved?.selectedCropId)
    ? saved.selectedCropId
    : DEMAND_FORECAST_CROPS[0]?.id ?? '';
  const crop = marketAnalysis.find((item) => item.id === selectedCropId);
  const numberString = (value, fallback) => (
    Number.isFinite(Number(value)) && Number(value) >= 0 ? String(value) : String(fallback)
  );

  return {
    selectedCropId,
    quantity: numberString(saved?.quantity, crop?.unit === 'quintal' ? 1 : 100),
    mandiPrice: numberString(saved?.mandiPrice, crop?.latestMandiPrice ?? 0),
    directBuyerPrice: numberString(
      saved?.directBuyerPrice,
      crop?.directBuyerReferencePrice ?? 0,
    ),
    productionCost: numberString(saved?.productionCost, DEFAULT_COSTS.productionCost),
    mandiTransportationCost: numberString(
      saved?.mandiTransportationCost,
      DEFAULT_COSTS.mandiTransportationCost,
    ),
    mandiPackagingCost: numberString(saved?.mandiPackagingCost, DEFAULT_COSTS.mandiPackagingCost),
    directBuyerTransportationCost: numberString(
      saved?.directBuyerTransportationCost,
      DEFAULT_COSTS.directBuyerTransportationCost,
    ),
    directBuyerPackagingCost: numberString(
      saved?.directBuyerPackagingCost,
      DEFAULT_COSTS.directBuyerPackagingCost,
    ),
  };
}

function formatRupees(value, maximumFractionDigits = 2) {
  if (!Number.isFinite(value)) return '—';
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits })}`;
}

function formatPercent(value) {
  if (!Number.isFinite(value)) return 'Not enough history';
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

function trendLabel(trend) {
  return trend.direction === 'insufficient_data'
    ? 'Not enough history'
    : `${trend.direction} (${formatPercent(trend.changePercentage)})`;
}

function PriceTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ks-market-intel__tooltip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <span key={item.dataKey}>
          <i style={{ background: item.color }} aria-hidden="true" />
          {item.name}: {item.dataKey === 'price'
            ? formatRupees(item.value)
            : Number(item.value).toLocaleString('en-IN')}
        </span>
      ))}
    </div>
  );
}

function getRecommendation(crop, earnings, bestForecast) {
  if (!crop) {
    return 'Choose a crop to compare the sample mandi history with a direct-sale reference.';
  }
  if (crop.directBuyerReferencePrice === null) {
    return 'No matching direct-sale reference is available in the sample listings. Enter a buyer offer before comparing net earnings.';
  }
  const recommendation = earnings.directBuyerNetAdvantage > 0
    ? `Your entered direct-sale price gives an estimated ${formatRupees(earnings.directBuyerNetAdvantage)} more net earnings than the mandi sample for this quantity. Confirm the buyer, payment terms, and delivery costs before deciding.`
    : earnings.directBuyerNetAdvantage < 0
      ? `At the prices entered, the mandi sample gives an estimated ${formatRupees(Math.abs(earnings.directBuyerNetAdvantage))} more net earnings for this quantity. Check whether a direct buyer can improve the offer.`
      : 'The two entered selling options currently estimate the same net earnings. Compare reliability, payment timing, and delivery requirements.';

  const demandNote = crop.demandTrend.direction === 'increasing'
    ? ` Sample demand is trending upward (${formatPercent(crop.demandTrend.changePercentage)} over the recent sample windows).`
    : crop.demandTrend.direction === 'decreasing'
      ? ` Sample demand is easing (${formatPercent(crop.demandTrend.changePercentage)} over the recent sample windows).`
      : '';
  const modelNote = bestForecast?.weeklyDemand !== null && bestForecast?.weeklyDemand !== undefined
    ? ` Best backtested model (${bestForecast.bestModel}) forecasts ${bestForecast.weeklyDemand.toLocaleString('en-IN')} ${crop.unit}/week demand.`
    : '';
  const priceNote = crop.priceTrend.direction === 'increasing'
    ? ' Mandi sample prices are rising; consider checking the next observation before scheduling a large lot.'
    : crop.priceTrend.direction === 'decreasing'
      ? ' Mandi sample prices are easing; avoid relying on an old price when planning a sale.'
      : '';

  return `${recommendation}${demandNote}${modelNote}${priceNote} These are planning signals from demo data, not a guaranteed sale or price forecast.`;
}

export default function FarmerMarketIntelligence({
  farmerId,
  catalogProducts = [],
  farmerProducts = [],
}) {
  const marketAnalysis = useMemo(() => buildMarketCropAnalysis({
    crops: DEMAND_FORECAST_CROPS,
    marketRecords: MARKET_DEMAND_RECORDS,
    catalogProducts,
    farmerProducts,
  }), [catalogProducts, farmerProducts]);
  const bestForecastByCrop = useMemo(() => {
    let records = [];
    try {
      records = getAllDemandRecords();
    } catch (caughtError) {
      console.error('Farmer Market Intelligence forecast records could not be loaded:', caughtError);
    }
    return Object.fromEntries(DEMAND_FORECAST_CROPS.map((crop) => (
      [crop.id, getBestModelForecastForCrop(crop.id, records, 7)]
    )));
  }, []);
  const [scenario, setScenario] = useState(
    () => getSavedScenario(farmerId, marketAnalysis),
  );
  const [persistenceError, setPersistenceError] = useState(false);

  const selectedCrop = marketAnalysis.find((crop) => crop.id === scenario.selectedCropId)
    ?? marketAnalysis[0];
  const bestForecast = bestForecastByCrop[selectedCrop?.id];
  const numericScenario = {
    quantity: scenario.quantity,
    mandiPrice: scenario.mandiPrice,
    directBuyerPrice: scenario.directBuyerPrice,
    productionCost: scenario.productionCost,
    mandiTransportationCost: scenario.mandiTransportationCost,
    mandiPackagingCost: scenario.mandiPackagingCost,
    directBuyerTransportationCost: scenario.directBuyerTransportationCost,
    directBuyerPackagingCost: scenario.directBuyerPackagingCost,
  };
  const earnings = calculateFarmerEarnings(numericScenario);
  const chartData = (selectedCrop?.history ?? []).map((item) => ({
    date: new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    }),
    price: item.price,
    demand: item.demand,
  }));
  const opportunities = [...marketAnalysis].sort((left, right) => {
    if (left.opportunityPerUnit === null && right.opportunityPerUnit === null) return 0;
    if (left.opportunityPerUnit === null) return 1;
    if (right.opportunityPerUnit === null) return -1;
    return right.opportunityPerUnit - left.opportunityPerUnit;
  });

  const updateScenario = (key) => (event) => {
    const { value } = event.target;
    if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0)) return;
    const nextScenario = { ...scenario, [key]: value };
    setScenario(nextScenario);
    setPersistenceError(!setStorageItem(getPreferencesKey(farmerId), nextScenario));
  };

  const handleCropChange = (event) => {
    const nextCrop = marketAnalysis.find((crop) => crop.id === event.target.value);
    if (!nextCrop) return;
    const nextScenario = {
      ...scenario,
      selectedCropId: nextCrop.id,
      mandiPrice: String(nextCrop.latestMandiPrice ?? 0),
      directBuyerPrice: String(nextCrop.directBuyerReferencePrice ?? 0),
    };
    setScenario(nextScenario);
    setPersistenceError(!setStorageItem(getPreferencesKey(farmerId), nextScenario));
  };

  const directPriceSource = selectedCrop?.directBuyerReferencePrice === null
    ? 'no matching sample listing is available'
    : selectedCrop?.referenceSource === 'farmer_listing'
      ? 'your matching listing'
      : 'sample marketplace listings';

  return (
    <div className="ks-market-intel">
      <header className="ks-market-intel__hero">
        <div>
          <span className="ks-market-intel__eyebrow"><BarChart3 size={15} aria-hidden="true" /> Farmer planning tools</span>
          <h1>AI Market Intelligence &amp; Profit Analyzer</h1>
          <p>Compare sample mandi observations with direct-sale references, then adjust costs to estimate your net earnings.</p>
        </div>
        <div className="ks-market-intel__hero-icon" aria-hidden="true"><IndianRupee size={30} /></div>
      </header>

      <div className="ks-market-intel__sample-note" role="note">
        <AlertCircle size={18} aria-hidden="true" />
        <span>
          Demo data only: mandi figures come from local sample records. Direct-sale references use your matching listing or sample marketplace listings, not verified buyer quotes. No live mandi prices are shown.
        </span>
      </div>
      {persistenceError && (
        <p className="ks-market-intel__storage-error" role="alert">
          Your changes are shown, but browser storage could not save these demo preferences.
        </p>
      )}

      <section className="ks-market-intel__comparison" aria-labelledby="ks-market-comparison-title">
        <div className="ks-market-intel__section-heading">
          <div>
            <span>PRICE &amp; DEMAND OUTLOOK</span>
            <h2 id="ks-market-comparison-title">Crop-wise market comparison</h2>
          </div>
          <span className="ks-market-intel__data-badge">Sample observations</span>
        </div>
        <div className="ks-market-intel__table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Crop / sample market</th>
                <th scope="col">Mandi avg. <small>(last 4 samples)</small></th>
                <th scope="col">Direct-sale reference</th>
                <th scope="col">Price trend</th>
                <th scope="col">Demand trend</th>
                <th scope="col">Opportunity</th>
              </tr>
            </thead>
            <tbody>
              {opportunities.map((crop) => (
                <tr key={crop.id}>
                  <td>
                    <strong>{crop.name}</strong>
                    <small><MapPin size={12} aria-hidden="true" /> {crop.marketLocation}</small>
                  </td>
                  <td>{crop.averageMandiPrice === null ? '—' : `${formatRupees(crop.averageMandiPrice)} / ${crop.unit}`}</td>
                  <td>
                    {crop.directBuyerReferencePrice === null
                      ? 'No sample'
                      : `${formatRupees(crop.directBuyerReferencePrice)} / ${crop.unit}`}
                    <small>{crop.referenceSource === 'farmer_listing' ? 'Your listing' : 'Catalog sample'}</small>
                  </td>
                  <td>
                    <span className={`ks-market-intel__trend ks-market-intel__trend--${crop.priceTrend.direction}`}>
                      {crop.priceTrend.direction === 'increasing'
                        ? <TrendingUp size={13} aria-hidden="true" />
                        : crop.priceTrend.direction === 'decreasing'
                          ? <TrendingDown size={13} aria-hidden="true" />
                          : <BarChart3 size={13} aria-hidden="true" />}
                      {trendLabel(crop.priceTrend)}
                    </span>
                  </td>
                  <td>{trendLabel(crop.demandTrend)}</td>
                  <td>
                    {crop.directBuyerReferencePrice === null || crop.latestMandiPrice === null
                      ? 'Enter a reference'
                      : crop.opportunityPerUnit > 0
                        ? `Direct ref. +${formatRupees(crop.opportunityPerUnit)} / ${crop.unit}`
                        : crop.opportunityPerUnit < 0
                          ? `Mandi ref. +${formatRupees(Math.abs(crop.opportunityPerUnit))} / ${crop.unit}`
                          : 'Similar reference prices'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ks-market-intel__analysis-grid">
        <article className="ks-market-intel__panel ks-market-intel__trend-panel">
          <div className="ks-market-intel__section-heading">
            <div>
              <span>SELECTED CROP</span>
              <h2>Market price &amp; demand trend</h2>
            </div>
            <label className="ks-market-intel__crop-select">
              <span className="ks-market-intel__sr-only">Select crop</span>
              <select value={scenario.selectedCropId} onChange={handleCropChange}>
                {marketAnalysis.map((crop) => <option key={crop.id} value={crop.id}>{crop.name}</option>)}
              </select>
            </label>
          </div>
          <div className="ks-market-intel__chart-heading">
            <span><i className="ks-market-intel__legend-dot ks-market-intel__legend-dot--price" /> Mandi sample price (₹/{selectedCrop?.unit})</span>
            <span><i className="ks-market-intel__legend-dot ks-market-intel__legend-dot--demand" /> Weekly demand sample ({selectedCrop?.unit})</span>
          </div>
          {bestForecast?.weeklyDemand !== null && bestForecast?.weeklyDemand !== undefined && (
            <p className="ks-market-intel__forecast-badge">
              Best model ({bestForecast.bestModel}) forecast: {bestForecast.weeklyDemand.toLocaleString('en-IN')} {selectedCrop?.unit}/week · {bestForecast.accuracy}% accuracy
            </p>
          )}
          <div className="ks-market-intel__chart">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="price" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="demand" orientation="right" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<PriceTrendTooltip />} />
                <Line yAxisId="price" type="monotone" dataKey="price" name="Mandi price" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="demand" type="monotone" dataKey="demand" name="Weekly demand" stroke="#e39a32" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="ks-market-intel__chart-footnote">
            Price movement compares the recent and preceding sample windows; demand uses the same local weekly observations. It is not a forecast or live market feed.
          </p>
        </article>

        <article className="ks-market-intel__panel ks-market-intel__scenario">
          <div className="ks-market-intel__section-heading">
            <div>
              <span>YOUR WHAT-IF SCENARIO</span>
              <h2><IndianRupee size={19} aria-hidden="true" /> Farmer Profit Analyzer</h2>
            </div>
            <span className="ks-market-intel__data-badge">Local device preferences</span>
          </div>
          {selectedCrop && (
            <>
              <p className="ks-market-intel__scenario-caption">
                Compare estimated earnings for {selectedCrop.name} at {selectedCrop.marketLocation}.
              </p>
              <div className="ks-market-intel__inputs">
                <label>
                  <span>Sale quantity ({selectedCrop.unit})</span>
                  <input type="number" min="0" step="any" value={scenario.quantity} onChange={updateScenario('quantity')} />
                </label>
                <label>
                  <span>Mandi sample price (₹ / {selectedCrop.unit})</span>
                  <input type="number" min="0" step="any" value={scenario.mandiPrice} onChange={updateScenario('mandiPrice')} />
                </label>
                <label>
                  <span>Direct-sale price (₹ / {selectedCrop.unit})</span>
                  <input type="number" min="0" step="any" value={scenario.directBuyerPrice} onChange={updateScenario('directBuyerPrice')} />
                </label>
                <label>
                  <span>Production cost (₹ total)</span>
                  <input type="number" min="0" step="any" value={scenario.productionCost} onChange={updateScenario('productionCost')} />
                </label>
                <label>
                  <span>Mandi transportation (₹ total)</span>
                  <input type="number" min="0" step="any" value={scenario.mandiTransportationCost} onChange={updateScenario('mandiTransportationCost')} />
                </label>
                <label>
                  <span>Mandi packaging (₹ total)</span>
                  <input type="number" min="0" step="any" value={scenario.mandiPackagingCost} onChange={updateScenario('mandiPackagingCost')} />
                </label>
                <label>
                  <span>Direct-sale transportation (₹ total)</span>
                  <input type="number" min="0" step="any" value={scenario.directBuyerTransportationCost} onChange={updateScenario('directBuyerTransportationCost')} />
                </label>
                <label>
                  <span>Direct-sale packaging (₹ total)</span>
                  <input type="number" min="0" step="any" value={scenario.directBuyerPackagingCost} onChange={updateScenario('directBuyerPackagingCost')} />
                </label>
              </div>
              <p className="ks-market-intel__reference-note">
                Direct-sale starting reference: {directPriceSource}. Adjust the price to the offer you receive; the sample listing price is not a buyer quote.
              </p>
              <div className="ks-market-intel__earnings-grid" aria-live="polite">
                <article>
                  <span><Boxes size={14} aria-hidden="true" /> Mandi total costs</span>
                  <strong>{formatRupees(earnings.mandi.totalCosts)}</strong>
                  <small>Production + mandi delivery costs</small>
                </article>
                <article>
                  <span><Boxes size={14} aria-hidden="true" /> Direct-sale total costs</span>
                  <strong>{formatRupees(earnings.directBuyer.totalCosts)}</strong>
                  <small>Production + direct delivery costs</small>
                </article>
                <article>
                  <span><IndianRupee size={14} aria-hidden="true" /> Net via mandi sample</span>
                  <strong>{formatRupees(earnings.mandi.netEarnings)}</strong>
                  <small>{formatRupees(earnings.mandi.netPerUnit)} net / {selectedCrop.unit}</small>
                </article>
                <article>
                  <span><PackageCheck size={14} aria-hidden="true" /> Net via direct sale</span>
                  <strong>{formatRupees(earnings.directBuyer.netEarnings)}</strong>
                  <small>{formatRupees(earnings.directBuyer.netPerUnit)} net / {selectedCrop.unit}</small>
                </article>
              </div>
              <details className="ks-market-intel__breakdown" open>
                <summary>Calculation breakdown</summary>
                <div>
                  <p><b>Mandi gross:</b> {scenario.quantity || 0} × {formatRupees(earnings.mandi.pricePerUnit)} = {formatRupees(earnings.mandi.grossEarnings)}</p>
                  <p><b>Mandi costs:</b> production {formatRupees(earnings.costBreakdown.production)} + transportation {formatRupees(earnings.costBreakdown.mandi.transportation)} + packaging {formatRupees(earnings.costBreakdown.mandi.packaging)} = {formatRupees(earnings.mandi.totalCosts)}.</p>
                  <p><b>Mandi net:</b> {formatRupees(earnings.mandi.grossEarnings)} gross − {formatRupees(earnings.mandi.totalCosts)} costs = {formatRupees(earnings.mandi.netEarnings)}. Break-even: {formatRupees(earnings.mandi.breakEvenPrice)} / {selectedCrop.unit}.</p>
                  <p><b>Direct-sale gross:</b> {scenario.quantity || 0} × {formatRupees(earnings.directBuyer.pricePerUnit)} = {formatRupees(earnings.directBuyer.grossEarnings)}</p>
                  <p><b>Direct-sale costs:</b> production {formatRupees(earnings.costBreakdown.production)} + transportation {formatRupees(earnings.costBreakdown.directBuyer.transportation)} + packaging {formatRupees(earnings.costBreakdown.directBuyer.packaging)} = {formatRupees(earnings.directBuyer.totalCosts)}.</p>
                  <p><b>Direct-sale net:</b> {formatRupees(earnings.directBuyer.grossEarnings)} gross − {formatRupees(earnings.directBuyer.totalCosts)} costs = {formatRupees(earnings.directBuyer.netEarnings)}. Break-even: {formatRupees(earnings.directBuyer.breakEvenPrice)} / {selectedCrop.unit}.</p>
                </div>
              </details>
            </>
          )}
        </article>
      </section>

      <section className="ks-market-intel__bottom-grid">
        <article className="ks-market-intel__panel ks-market-intel__recommendation">
          <span className="ks-market-intel__recommendation-icon"><Lightbulb size={19} aria-hidden="true" /></span>
          <div>
            <span>FARMER-FRIENDLY GUIDANCE · DEMO</span>
            <h2>Better selling opportunity</h2>
            <p>{getRecommendation(selectedCrop, earnings, bestForecast)}</p>
          </div>
        </article>
        <article className="ks-market-intel__panel ks-market-intel__opportunity">
          <span className="ks-market-intel__opportunity-icon">
            {earnings.directBuyerNetAdvantage >= 0
              ? <ArrowUpRight size={20} aria-hidden="true" />
              : <ArrowDownRight size={20} aria-hidden="true" />}
          </span>
          <div>
            <span>DIRECT-SALE NET DIFFERENCE</span>
            <strong>{formatRupees(Math.abs(earnings.directBuyerNetAdvantage))}</strong>
            <small>
              {earnings.directBuyerNetAdvantage >= 0 ? 'above' : 'below'} mandi sample for the current scenario
            </small>
          </div>
        </article>
      </section>
      <p className="ks-market-intel__disclaimer">
        Estimates exclude any costs not entered above, taxes, commissions, spoilage, and payment risk. Confirm current prices and buyer terms locally before making a selling decision.
      </p>
    </div>
  );
}
