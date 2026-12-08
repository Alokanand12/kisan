import { getStorageItem, setStorageItem } from '../utils/storage.js';

export const MATCHING_INQUIRIES_STORAGE_KEY = 'kisansetu_matching_inquiries';
export const MATCHING_INQUIRIES_UPDATED_EVENT = 'kisansetu:matching-inquiries-updated';

const CROP_ALIASES = {
  tomato: ['tomato'],
  onion: ['onion'],
  potato: ['potato'],
  carrot: ['carrot'],
  wheat: ['wheat'],
  rice: ['rice'],
  soybean: ['soybean', 'soya bean'],
  mango: ['mango'],
  banana: ['banana', 'plantain'],
  garlic: ['garlic'],
};

const SCORE_WEIGHTS = {
  crop: 25,
  quantity: 25,
  location: 15,
  price: 20,
  harvest: 15,
};

function normalize(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function resolveCrop(name) {
  const normalized = normalize(name);
  for (const [crop, aliases] of Object.entries(CROP_ALIASES)) {
    if (aliases.some((alias) => {
      const value = normalize(alias);
      return normalized === value
        || normalized.startsWith(`${value} `)
        || normalized.endsWith(` ${value}`)
        || normalized.includes(` ${value} `);
    })) {
      return crop;
    }
  }
  return normalized;
}

function getStock(product) {
  const value = product?.quantity ?? product?.stock;
  return Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
}

function getUnit(product) {
  return normalize(product?.unit || 'kg');
}

function getPrice(product) {
  return Number(product?.pricePerUnit ?? product?.price ?? product?.pricePerKg ?? 0);
}

function getLocationParts(value) {
  return String(value || '')
    .split(',')
    .map(normalize)
    .filter(Boolean);
}

function getLocationScore(product, requirement) {
  const productParts = [
    ...getLocationParts(product?.farmerVillage),
    ...getLocationParts(product?.location),
  ];
  const requirementParts = getLocationParts(requirement?.location);
  if (!productParts.length || !requirementParts.length) return 5;

  const city = requirementParts[0];
  if (productParts.includes(city) || productParts.some((part) => part.startsWith(`${city} `))) {
    return SCORE_WEIGHTS.location;
  }

  const state = requirementParts[requirementParts.length - 1];
  return productParts.includes(state) ? 10 : 0;
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isAvailable(product) {
  const status = normalize(product?.status);
  const availability = normalize(product?.availability);
  return getStock(product) > 0
    && status !== 'out of stock'
    && !availability.includes('out of stock');
}

export function getMatchBreakdown(product, requirement) {
  const requiredCrop = resolveCrop(requirement?.crop);
  const productCrop = resolveCrop(product?.name);
  const cropMatch = requiredCrop === productCrop;
  const stock = getStock(product);
  const unitMatches = getUnit(product) === getUnit(requirement);
  const requiredQuantity = Math.max(0, Number(requirement?.quantity) || 0);
  const quantityRatio = requiredQuantity > 0 && unitMatches
    ? Math.min(stock / requiredQuantity, 1)
    : 0;
  const price = getPrice(product);
  const expectedPrice = Number(requirement?.expectedPrice) || 0;
  const available = isAvailable(product);
  const harvestDate = parseDate(product?.harvestDate);
  const harvestBy = parseDate(requirement?.harvestBy);

  let priceScore = 0;
  if (price > 0 && expectedPrice > 0) {
    const overExpectedRatio = price / expectedPrice;
    if (overExpectedRatio <= 1) priceScore = SCORE_WEIGHTS.price;
    else if (overExpectedRatio <= 1.1) priceScore = 15;
    else if (overExpectedRatio <= 1.25) priceScore = 8;
  }

  const cropScore = cropMatch ? SCORE_WEIGHTS.crop : 0;
  const quantityScore = Math.round(SCORE_WEIGHTS.quantity * quantityRatio);
  const locationScore = getLocationScore(product, requirement);
  const harvestScore = !available
    ? 0
    : harvestBy && harvestDate && harvestDate > harvestBy
      ? 0
      : harvestDate
        ? SCORE_WEIGHTS.harvest
        : 10;

  const score = cropScore + quantityScore + locationScore + priceScore + harvestScore;
  const stockLabel = `${stock.toLocaleString('en-IN')} ${product?.unit || 'kg'} available`;
  const quantityLabel = !unitMatches
    ? `Unit mismatch (${product?.unit || 'kg'} vs ${requirement?.unit || 'kg'})`
    : stock >= requiredQuantity
      ? `Can fulfill ${requiredQuantity.toLocaleString('en-IN')} ${requirement?.unit || 'kg'}`
      : `Can fulfill ${stock.toLocaleString('en-IN')} of ${requiredQuantity.toLocaleString('en-IN')} ${requirement?.unit || 'kg'}`;

  return {
    score,
    crop: { score: cropScore, max: SCORE_WEIGHTS.crop, label: cropMatch ? 'Crop matches' : 'Different crop' },
    quantity: { score: quantityScore, max: SCORE_WEIGHTS.quantity, label: quantityLabel, stock },
    location: {
      score: locationScore,
      max: SCORE_WEIGHTS.location,
      label: locationScore === 15 ? 'Same locality' : locationScore === 10 ? 'Same state' : locationScore === 5 ? 'Location not listed' : 'Different state',
    },
    price: {
      score: priceScore,
      max: SCORE_WEIGHTS.price,
      label: price > 0 && expectedPrice > 0
        ? `₹${price.toLocaleString('en-IN')}/${product?.unit || 'kg'} vs ₹${expectedPrice.toLocaleString('en-IN')} expected`
        : 'Price unavailable',
    },
    harvest: {
      score: harvestScore,
      max: SCORE_WEIGHTS.harvest,
      label: !available
        ? 'No listed stock'
        : harvestDate
          ? 'Listed stock is available by requested date'
          : 'Listed stock; harvest date not provided',
    },
    available,
    stockLabel,
  };
}

export function getMatchingProducts(products, requirement, minimumScore = 0) {
  return products
    .map((product) => ({ product, breakdown: getMatchBreakdown(product, requirement) }))
    .filter(({ breakdown }) => breakdown.available && breakdown.crop.score > 0 && breakdown.score >= minimumScore)
    .sort((left, right) => right.breakdown.score - left.breakdown.score);
}

export function readMatchingInquiries() {
  const inquiries = getStorageItem(MATCHING_INQUIRIES_STORAGE_KEY, []);
  return Array.isArray(inquiries) ? inquiries : [];
}

export function saveMatchingInquiries(inquiries) {
  const saved = setStorageItem(MATCHING_INQUIRIES_STORAGE_KEY, inquiries);
  if (saved && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MATCHING_INQUIRIES_UPDATED_EVENT));
  }
  return saved;
}

export function createMatchingInquiry({ product, requirement, user, quantity, offerPrice, message }) {
  const name = user?.fullName || user?.name || 'Demo user';
  return {
    id: `matching-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    productId: String(product.id),
    productName: product.name,
    requirementId: requirement.id,
    buyerId: requirement.buyerId,
    buyerName: requirement.buyerName,
    farmerId: String(product.ownerId ?? product.farmerId ?? ''),
    farmerName: product.farmerName || name,
    senderId: String(user?.id || user?.email || name),
    senderName: name,
    senderRole: user?.role || 'customer',
    recipientId: user?.role === 'farmer' ? requirement.buyerId : String(product.ownerId ?? product.farmerId ?? ''),
    quantity: Number(quantity),
    unit: requirement.unit || product.unit || 'kg',
    offerPrice: Number(offerPrice),
    message: String(message || '').trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
