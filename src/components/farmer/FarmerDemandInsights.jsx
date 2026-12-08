import { useMemo } from 'react';
import { ArrowRight, BarChart3, Boxes, Lightbulb, MapPin, Sprout, TrendingDown, TrendingUp } from 'lucide-react';
import { useDemandForecast } from '../../context/demandForecastState';
import { calculateDemandForecast } from '../../services/ai/demandForecast.js';
import './FarmerDemandInsights.css';

const CROP_MATCHERS = [
  { id: 'crop-tomato', pattern: /\btomato(?:es)?\b/ },
  { id: 'crop-potato', pattern: /\bpotato(?:es)?\b/, excluded: /\bsweet\s+potato(?:es)?\b/ },
  { id: 'crop-onion', pattern: /\bonions?\b/ },
  { id: 'crop-wheat', pattern: /\bwheat\b/, excluded: /\b(flour|atta|dalia)\b/ },
  { id: 'crop-rice', pattern: /\brice\b/, excluded: /\b(flour|poha|murmura)\b/ },
  { id: 'crop-soybean', pattern: /\b(?:soy|soya)\s*beans?\b|\bsoybeans?\b/ },
  { id: 'crop-maize', pattern: /\bmaize\b|\bmakka\b|\bcorn\b/, excluded: /\b(sweet|baby)\s+corn\b/ },
];

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
}

function findCropId(product) {
  if (typeof product?.cropId === 'string' && CROP_MATCHERS.some((crop) => crop.id === product.cropId)) {
    return product.cropId;
  }
  const name = normalizeText(`${product?.name || ''} ${product?.variety || ''}`);
  return CROP_MATCHERS.find((crop) => crop.pattern.test(name) && !crop.excluded?.test(name))?.id ?? null;
}

function normalizeMassUnit(value) {
  const unit = normalizeText(value).replace(/\s/g, '');
  if (['kg', 'kgs', 'kilogram', 'kilograms'].includes(unit)) return 'kg';
  if (['q', 'qtl', 'quintal', 'quintals'].includes(unit)) return 'quintal';
  return unit || null;
}

function convertInventory(quantity, fromUnit, toUnit) {
  const amount = Number(quantity);
  const sourceUnit = normalizeMassUnit(fromUnit);
  const targetUnit = normalizeMassUnit(toUnit);
  if (!Number.isFinite(amount) || amount < 0 || !sourceUnit || !targetUnit) return null;
  if (sourceUnit === targetUnit) return amount;
  if (sourceUnit === 'kg' && targetUnit === 'quintal') return amount / 100;
  if (sourceUnit === 'quintal' && targetUnit === 'kg') return amount * 100;
  return null;
}

function formatQuantity(value) {
  return Number.isFinite(value)
    ? new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(value)
    : '—';
}

function getTrendIcon(trend) {
  if (trend === 'increasing') return TrendingUp;
  if (trend === 'decreasing') return TrendingDown;
  return BarChart3;
}

function getRecommendation(item) {
  const { forecast, inventory } = item;
  if (forecast.status === 'insufficient_data') {
    return 'Add or verify weekly market observations before using a demand estimate for planning.';
  }
  if (forecast.demandTrend === 'increasing' && inventory !== null && inventory < forecast.predictedDemand) {
    return `Recent sample demand is rising. Review harvest plans and check open buyer orders before committing more supply.`;
  }
  if (forecast.demandTrend === 'decreasing') {
    return 'Recent sample demand is easing. Avoid expanding stock until you confirm orders and market plans.';
  }
  if (inventory !== null && inventory >= forecast.predictedDemand) {
    return 'Your listed inventory meets or exceeds this sample estimate. Consider staggered releases and confirm buyer orders.';
  }
  return 'Use this sample estimate as a planning guide and confirm supply with buyers before harvesting or shipping.';
}

function getBuyerDemand(cropId, orders) {
  return orders.flatMap((order) => {
    const status = String(order.status || '').toLowerCase();
    if (status === 'cancelled' || status === 'delivered') return [];
    const matchingItems = (Array.isArray(order.items) ? order.items : [])
      .filter((item) => findCropId(item) === cropId);
    if (matchingItems.length === 0) return [];
    return [{
      id: order.id,
      buyer: order.customerName || 'Marketplace buyer',
      status: order.status || 'Processing',
      quantity: matchingItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
      unit: matchingItems.length === 1 ? matchingItems[0].unit || 'kg' : 'listed units',
    }];
  });
}

function FarmerDemandInsights({ products, orders, onOpenForecast }) {
  const {
    records,
    crops,
    loading,
    error,
  } = useDemandForecast();

  const insights = useMemo(() => {
    const listingsByCrop = new Map();
    products.forEach((product) => {
      const cropId = findCropId(product);
      if (!cropId) return;
      const listings = listingsByCrop.get(cropId) || [];
      listings.push(product);
      listingsByCrop.set(cropId, listings);
    });

    return [...listingsByCrop.entries()].map(([cropId, listings]) => {
      const crop = crops.find((item) => item.id === cropId);
      let forecast;
      try {
        forecast = calculateDemandForecast(records, { cropId, horizonDays: 7 });
      } catch (caughtError) {
        console.error(`Farmer demand forecast failed for ${cropId}:`, caughtError);
        forecast = null;
      }

      const unit = forecast?.unit && forecast.unit !== 'mixed' ? forecast.unit : null;
      const convertibleInventory = listings.map((product) => convertInventory(
        product.quantity ?? product.stock,
        product.unit,
        unit,
      ));
      const inventory = unit && convertibleInventory.every(Number.isFinite)
        ? convertibleInventory.reduce((sum, quantity) => sum + quantity, 0)
        : null;

      return {
        cropId,
        cropName: crop?.name || forecast?.cropName || listings[0]?.name || 'Crop',
        listings,
        forecast,
        unit,
        inventory,
        buyerDemand: getBuyerDemand(cropId, orders),
      };
    });
  }, [products, orders, records, crops]);

  return (
    <section className="ks-fd-panel ks-fd-demand" aria-labelledby="ks-fd-demand-title">
      <div className="ks-fd-panel__header ks-fd-demand__header">
        <div>
          <span className="ks-fd-demand__eyebrow"><Sprout size={14} aria-hidden="true" /> FARM PLANNING</span>
          <h3 id="ks-fd-demand-title"><BarChart3 size={18} aria-hidden="true" /> AI Demand Insights</h3>
          <p className="ks-fd-muted">Rule-based demo estimates for your listed crops, calculated from local sample and custom records.</p>
        </div>
        <button type="button" className="ks-fd-button ks-fd-button--secondary" onClick={onOpenForecast}>
          Full forecast <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="ks-fd-demand__notice" role="note">
        <MapPin size={15} aria-hidden="true" />
        <span>Sample market data only — not live prices, verified forecasts, or active buyer leads.</span>
      </div>

      {loading ? (
        <div className="ks-fd-demand__state" role="status">Loading demand records…</div>
      ) : error ? (
        <div className="ks-fd-demand__state ks-fd-demand__state--error" role="alert">{error}</div>
      ) : insights.length === 0 ? (
        <div className="ks-fd-demand__state">
          <Boxes size={22} aria-hidden="true" />
          <span>Add a listing for Tomato, Potato, Onion, Wheat, Rice, Soybean, or Maize to see its sample demand insight.</span>
        </div>
      ) : (
        <>
          <div className="ks-fd-demand__grid">
            {insights.map((item) => {
              const forecast = item.forecast;
              const TrendIcon = getTrendIcon(forecast?.demandTrend);
              const predictionAvailable = forecast?.status === 'ok';
              const buyerOrders = item.buyerDemand;

              return (
                <article className="ks-fd-demand-card" key={item.cropId}>
                  <div className="ks-fd-demand-card__top">
                    <div>
                      <h4>{item.cropName}</h4>
                      <span>{item.listings.length} listed product{item.listings.length === 1 ? '' : 's'}</span>
                    </div>
                    {forecast && (
                      <span className={`ks-fd-demand-card__trend ks-fd-demand-card__trend--${forecast.demandTrend}`}>
                        <TrendIcon size={14} aria-hidden="true" />
                        {forecast.demandTrend.replace('_', ' ')}
                      </span>
                    )}
                  </div>

                  {predictionAvailable ? (
                    <>
                      <div className="ks-fd-demand-card__metrics">
                        <div>
                          <span>Estimated demand · next 7 days</span>
                          <strong>{formatQuantity(forecast.predictedDemand)} <small>{item.unit || 'units'}</small></strong>
                        </div>
                        <div>
                          <span>Your listed inventory</span>
                          <strong>{item.inventory === null ? 'Not comparable' : `${formatQuantity(item.inventory)} ${item.unit}`}</strong>
                        </div>
                      </div>
                      <p className="ks-fd-demand-card__meta">
                        {forecast.classification} demand · {forecast.confidence.level.toLowerCase()} confidence · {forecast.observationCount} weekly observations
                      </p>
                    </>
                  ) : (
                    <p className="ks-fd-demand-card__meta">
                      Not enough valid history for a prediction ({forecast?.observationCount ?? 0} observations; 2 required).
                    </p>
                  )}

                  <div className="ks-fd-demand-card__recommendation">
                    <Lightbulb size={15} aria-hidden="true" />
                    <span>{forecast ? getRecommendation({ forecast, inventory: item.inventory }) : 'Check the forecast page for details about unavailable records.'}</span>
                  </div>

                  {buyerOrders.length > 0 ? (
                    <div className="ks-fd-demand-card__buyers">
                      <strong>Open buyer orders</strong>
                      {buyerOrders.slice(0, 2).map((buyerOrder) => (
                        <span key={buyerOrder.id}>
                          {buyerOrder.buyer} · {formatQuantity(buyerOrder.quantity)} {buyerOrder.unit} · {buyerOrder.status}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="ks-fd-demand-card__no-buyers">No open buyer orders match this crop. Forecast demand is not an active buyer request.</p>
                  )}
                </article>
              );
            })}
          </div>
          <p className="ks-fd-demand__footnote">Inventory is compared only when its unit can be converted to the sample forecast unit. Demand reflects the sample markets combined; use it for planning, not as a guaranteed sale.</p>
        </>
      )}
    </section>
  );
}

export default FarmerDemandInsights;
