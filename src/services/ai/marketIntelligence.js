function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
}

function normalizeUnit(value) {
  const unit = normalizeText(value).replace(/\s/g, '');
  if (['kg', 'kgs', 'kilogram', 'kilograms'].includes(unit)) return 'kg';
  if (['q', 'qtl', 'quintal', 'quintals'].includes(unit)) return 'quintal';
  return unit || null;
}

function getProductPrice(product) {
  const price = Number(product?.price ?? product?.pricePerUnit ?? product?.basePrice);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

function convertPrice(price, fromUnit, toUnit) {
  const sourceUnit = normalizeUnit(fromUnit);
  const targetUnit = normalizeUnit(toUnit);
  if (!Number.isFinite(price) || !sourceUnit || !targetUnit) return null;
  if (sourceUnit === targetUnit) return price;
  if (sourceUnit === 'kg' && targetUnit === 'quintal') return price * 100;
  if (sourceUnit === 'quintal' && targetUnit === 'kg') return price / 100;
  return null;
}

const CROP_ALIASES = {
  'crop-tomato': ['tomato'],
  'crop-potato': ['potato'],
  'crop-onion': ['onion'],
  'crop-wheat': ['wheat'],
  'crop-rice': ['rice'],
  'crop-soybean': ['soybean', 'soy bean', 'soya bean', 'soy beans'],
  'crop-maize': ['maize', 'corn', 'makka'],
};

export function getCropIdForProduct(product, crops) {
  if (typeof product?.cropId === 'string' && crops.some((crop) => crop.id === product.cropId)) {
    return product.cropId;
  }

  const description = normalizeText(`${product?.name || ''} ${product?.variety || ''}`);
  return crops.find((crop) => {
    const aliases = CROP_ALIASES[crop.id] || [normalizeText(crop.name)];
    if (!aliases.some((alias) => description.includes(alias))) return false;
    if (crop.id === 'crop-potato' && description.includes('sweet potato')) return false;
    if (crop.id === 'crop-maize' && /(sweet|baby) corn/.test(description)) return false;
    if (crop.id === 'crop-wheat' && /(flour|atta|dalia)/.test(description)) return false;
    if (crop.id === 'crop-rice' && /(flour|poha|murmura)/.test(description)) return false;
    return true;
  })?.id ?? null;
}

function getTrend(observations, valueKey) {
  if (observations.length < 2) {
    return { direction: 'insufficient_data', changePercentage: null };
  }
  const windowSize = Math.min(3, Math.floor(observations.length / 2));
  const previous = observations.slice(-2 * windowSize, -windowSize);
  const recent = observations.slice(-windowSize);
  const previousAverage = previous.reduce((sum, item) => sum + item[valueKey], 0) / previous.length;
  const recentAverage = recent.reduce((sum, item) => sum + item[valueKey], 0) / recent.length;
  const changePercentage = previousAverage === 0
    ? null
    : ((recentAverage - previousAverage) / previousAverage) * 100;
  const tolerance = Math.max(Math.abs(previousAverage), Math.abs(recentAverage), 1) * 0.03;

  return {
    direction: recentAverage - previousAverage > tolerance
      ? 'increasing'
      : recentAverage - previousAverage < -tolerance
        ? 'decreasing'
        : 'stable',
    changePercentage: changePercentage === null
      ? null
      : Math.round(changePercentage * 10) / 10,
  };
}

function getPriceReference(crop, catalogProducts, farmerProducts) {
  const farmerListings = farmerProducts
    .filter((product) => getCropIdForProduct(product, [crop]) === crop.id);
  const toPrices = (products) => products
    .map((product) => convertPrice(getProductPrice(product), product.unit, crop.unit))
    .filter(Number.isFinite);
  const farmerPrices = toPrices(farmerListings);
  const catalogPrices = toPrices(catalogProducts.filter(
    (product) => getCropIdForProduct(product, [crop]) === crop.id,
  ));
  const prices = farmerPrices.length > 0 ? farmerPrices : catalogPrices;

  return {
    directBuyerReferencePrice: prices.length
      ? Math.round((prices.reduce((sum, price) => sum + price, 0) / prices.length) * 100) / 100
      : null,
    referenceCount: prices.length,
    referenceSource: farmerPrices.length > 0 ? 'farmer_listing' : 'sample_catalog',
  };
}

export function buildMarketCropAnalysis({
  crops,
  marketRecords,
  catalogProducts = [],
  farmerProducts = [],
}) {
  if (!Array.isArray(crops) || !Array.isArray(marketRecords)) {
    throw new TypeError('Crops and market records must be arrays.');
  }

  return crops.map((crop) => {
    const history = marketRecords
      .filter((record) => (
        record?.cropId === crop.id
        && record.marketPrice !== null
        && record.marketPrice !== undefined
        && String(record.marketPrice).trim() !== ''
        && Number.isFinite(Number(record.marketPrice))
        && record.historicalDemand !== null
        && record.historicalDemand !== undefined
        && String(record.historicalDemand).trim() !== ''
        && Number.isFinite(Number(record.historicalDemand))
      ))
      .map((record) => ({
        date: record.date,
        marketLocation: record.marketLocation,
        price: convertPrice(
          Number(record.marketPrice),
          record.marketPriceUnit ?? record.priceUnit ?? crop.unit,
          crop.unit,
        ),
        demand: Number(record.historicalDemand),
      }))
      .filter((record) => Number.isFinite(record.price))
      .sort((left, right) => left.date.localeCompare(right.date));
    const recentHistory = history.slice(-4);
    const mandiPrice = recentHistory.length
      ? Math.round(
        (recentHistory.reduce((sum, item) => sum + item.price, 0) / recentHistory.length) * 100,
      ) / 100
      : null;
    const reference = getPriceReference(crop, catalogProducts, farmerProducts);

    return {
      ...crop,
      history,
      latestMandiPrice: history.at(-1)?.price ?? null,
      averageMandiPrice: mandiPrice,
      marketLocation: history.at(-1)?.marketLocation ?? crop.defaultLocation,
      priceTrend: getTrend(history, 'price'),
      demandTrend: getTrend(history, 'demand'),
      ...reference,
      opportunityPerUnit: mandiPrice !== null && reference.directBuyerReferencePrice !== null
        ? Math.round((reference.directBuyerReferencePrice - mandiPrice) * 100) / 100
        : null,
    };
  });
}

function validateNonNegative(name, value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new RangeError(`${name} must be a finite non-negative number.`);
  }
  return number;
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateFarmerEarnings({
  quantity,
  mandiPrice,
  directBuyerPrice,
  productionCost,
  mandiTransportationCost,
  mandiPackagingCost,
  directBuyerTransportationCost,
  directBuyerPackagingCost,
}) {
  const safeQuantity = validateNonNegative('quantity', quantity);
  const safeMandiPrice = validateNonNegative('mandiPrice', mandiPrice);
  const safeBuyerPrice = validateNonNegative('directBuyerPrice', directBuyerPrice);
  const safeProductionCost = validateNonNegative('productionCost', productionCost);
  const safeMandiTransportationCost = validateNonNegative(
    'mandiTransportationCost',
    mandiTransportationCost,
  );
  const safeMandiPackagingCost = validateNonNegative('mandiPackagingCost', mandiPackagingCost);
  const safeBuyerTransportationCost = validateNonNegative(
    'directBuyerTransportationCost',
    directBuyerTransportationCost,
  );
  const safeBuyerPackagingCost = validateNonNegative(
    'directBuyerPackagingCost',
    directBuyerPackagingCost,
  );
  const mandiCosts = roundMoney(
    safeProductionCost + safeMandiTransportationCost + safeMandiPackagingCost,
  );
  const directBuyerCosts = roundMoney(
    safeProductionCost + safeBuyerTransportationCost + safeBuyerPackagingCost,
  );
  const mandiGross = roundMoney(safeQuantity * safeMandiPrice);
  const directBuyerGross = roundMoney(safeQuantity * safeBuyerPrice);
  const mandiNet = roundMoney(mandiGross - mandiCosts);
  const directBuyerNet = roundMoney(directBuyerGross - directBuyerCosts);

  return {
    quantity: safeQuantity,
    costBreakdown: {
      production: roundMoney(safeProductionCost),
      mandi: {
        transportation: roundMoney(safeMandiTransportationCost),
        packaging: roundMoney(safeMandiPackagingCost),
        total: mandiCosts,
      },
      directBuyer: {
        transportation: roundMoney(safeBuyerTransportationCost),
        packaging: roundMoney(safeBuyerPackagingCost),
        total: directBuyerCosts,
      },
    },
    mandi: {
      pricePerUnit: roundMoney(safeMandiPrice),
      grossEarnings: mandiGross,
      totalCosts: mandiCosts,
      netEarnings: mandiNet,
      netPerUnit: safeQuantity > 0 ? roundMoney(mandiNet / safeQuantity) : 0,
      breakEvenPrice: safeQuantity > 0 ? roundMoney(mandiCosts / safeQuantity) : 0,
    },
    directBuyer: {
      pricePerUnit: roundMoney(safeBuyerPrice),
      grossEarnings: directBuyerGross,
      totalCosts: directBuyerCosts,
      netEarnings: directBuyerNet,
      netPerUnit: safeQuantity > 0 ? roundMoney(directBuyerNet / safeQuantity) : 0,
      breakEvenPrice: safeQuantity > 0 ? roundMoney(directBuyerCosts / safeQuantity) : 0,
    },
    directBuyerNetAdvantage: roundMoney(directBuyerNet - mandiNet),
  };
}
