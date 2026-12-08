import { getStorageItem, setStorageItem } from '../utils/storage.js';

export const FPO_REQUESTS_STORAGE_KEY = 'kisansetu_fpo_procurement_requests';
export const FPO_REQUESTS_UPDATED_EVENT = 'kisansetu:fpo-procurement-updated';

const ACTIVE_REQUEST_STATUSES = new Set(['requested', 'approved', 'collecting', 'fulfilled']);
const STATUS_TRANSITIONS = {
  requested: ['approved', 'cancelled'],
  approved: ['collecting', 'cancelled'],
  collecting: ['fulfilled', 'cancelled'],
  fulfilled: [],
  cancelled: [],
};

export function getAllowedProcurementStatusTransitions(status) {
  return [...(STATUS_TRANSITIONS[normalize(status)] || [])];
}

const CROP_ALIASES = {
  tomato: ['tomato'],
  onion: ['onion'],
  potato: ['potato'],
  wheat: ['wheat'],
  rice: ['rice'],
  soybean: ['soybean', 'soya bean'],
  mango: ['mango'],
  banana: ['banana', 'plantain'],
  carrot: ['carrot'],
  garlic: ['garlic'],
  'green chili': ['green chili', 'chilli', 'chili'],
  corn: ['corn', 'maize'],
};

function normalize(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function normalizeFpoCrop(value) {
  const normalized = normalize(value);
  for (const [crop, aliases] of Object.entries(CROP_ALIASES)) {
    if (aliases.some((alias) => {
      const candidate = normalize(alias);
      return normalized === candidate
        || normalized.startsWith(`${candidate} `)
        || normalized.endsWith(` ${candidate}`)
        || normalized.includes(` ${candidate} `);
    })) {
      return crop;
    }
  }
  return normalized;
}

function getListingStock(product) {
  const raw = product?.quantity ?? product?.stock ?? 0;
  const stock = Number(raw);
  return Number.isFinite(stock) ? Math.max(0, stock) : 0;
}

function getProductUnit(product) {
  return normalize(product?.unit || 'kg');
}

function getProductPrice(product) {
  return Number(product?.pricePerUnit ?? product?.price ?? product?.pricePerKg ?? 0);
}

function getReservedQuantities(requests) {
  const reserved = new Map();
  for (const request of requests) {
    if (!ACTIVE_REQUEST_STATUSES.has(normalize(request.status))) continue;
    for (const contribution of request.contributions || []) {
      const productId = String(contribution.productId);
      reserved.set(productId, (reserved.get(productId) || 0) + Number(contribution.quantity || 0));
    }
  }
  return reserved;
}

export function buildAssociatedListings(products, farmers, requests = []) {
  const farmerByName = new Map(farmers.map((farmer) => [normalize(farmer.name), farmer]));
  const reserved = getReservedQuantities(requests);

  return products
    .map((product) => {
      const farmer = farmerByName.get(normalize(product.farmerName));
      if (!farmer) return null;
      const listedQuantity = getListingStock(product);
      const status = normalize(product.status);
      const availability = normalize(product.availability);
      const canSell = status !== 'inactive'
        && status !== 'out of stock'
        && !availability.includes('out of stock')
        && listedQuantity > 0;
      const reservedQuantity = reserved.get(String(product.id)) || 0;
      return {
        ...product,
        fpoFarmer: farmer,
        cropKey: normalizeFpoCrop(product.name),
        listedQuantity,
        reservedQuantity,
        availableQuantity: canSell ? Math.max(0, listedQuantity - reservedQuantity) : 0,
      };
    })
    .filter(Boolean)
    .sort((left, right) => left.fpoFarmer.name.localeCompare(right.fpoFarmer.name)
      || left.name.localeCompare(right.name));
}

export function buildCombinedInventory(listings) {
  const inventory = new Map();
  for (const listing of listings) {
    if (listing.availableQuantity <= 0) continue;
    const unit = listing.unit || 'kg';
    const key = `${listing.cropKey}|${normalize(unit)}`;
    const current = inventory.get(key) || {
      cropKey: listing.cropKey,
      crop: listing.cropKey.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      unit,
      availableQuantity: 0,
      listingCount: 0,
      farmerQuantities: new Map(),
    };
    current.availableQuantity += listing.availableQuantity;
    current.listingCount += 1;
    current.farmerQuantities.set(
      listing.fpoFarmer.id,
      (current.farmerQuantities.get(listing.fpoFarmer.id) || 0) + listing.availableQuantity
    );
    inventory.set(key, current);
  }

  return [...inventory.values()]
    .map((row) => ({
      ...row,
      farmerCount: row.farmerQuantities.size,
      farmers: [...row.farmerQuantities.entries()]
        .map(([farmerId, quantity]) => ({ farmerId, quantity }))
        .sort((left, right) => right.quantity - left.quantity),
    }))
    .sort((left, right) => left.crop.localeCompare(right.crop) || left.unit.localeCompare(right.unit));
}

export function getQuantityTotals(listings) {
  const totals = new Map();
  for (const listing of listings) {
    if (listing.availableQuantity <= 0) continue;
    const unit = listing.unit || 'kg';
    totals.set(unit, (totals.get(unit) || 0) + listing.availableQuantity);
  }
  return [...totals.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([unit, quantity]) => ({ unit, quantity }));
}

export function validateProcurementContributions(requirement, contributions, listings) {
  const errors = [];
  if (!requirement) return { valid: false, errors: ['Choose a buyer requirement.'], totalQuantity: 0, allocations: [] };
  if (!Array.isArray(contributions) || contributions.length === 0) {
    return { valid: false, errors: ['Add at least one farmer contribution.'], totalQuantity: 0, allocations: [] };
  }

  const listingById = new Map(listings.map((listing) => [String(listing.id), listing]));
  const seenProductIds = new Set();
  const seenFarmerIds = new Set();
  const allocations = [];
  let totalQuantity = 0;

  for (const contribution of contributions) {
    const productId = String(contribution.productId || '');
    const quantity = Number(contribution.quantity);
    if (seenProductIds.has(productId)) {
      errors.push(`Listing ${productId} is included more than once.`);
      continue;
    }
    seenProductIds.add(productId);

    const listing = listingById.get(productId);
    if (!listing) {
      errors.push(`Listing ${productId} is no longer available to this FPO.`);
      continue;
    }
    if (listing.cropKey !== requirement.cropKey || getProductUnit(listing) !== normalize(requirement.unit)) {
      errors.push(`${listing.name} does not match the selected crop and unit.`);
      continue;
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      errors.push(`Enter a contribution greater than zero for ${listing.name}.`);
      continue;
    }
    if (quantity > listing.availableQuantity) {
      errors.push(`${listing.fpoFarmer.name} has only ${listing.availableQuantity} ${listing.unit} available for ${listing.name}.`);
      continue;
    }
    if (seenFarmerIds.has(listing.fpoFarmer.id)) {
      errors.push(`${listing.fpoFarmer.name} can contribute only once to this request.`);
      continue;
    }

    seenFarmerIds.add(listing.fpoFarmer.id);
    totalQuantity += quantity;
    allocations.push({
      productId,
      productName: listing.name,
      farmerId: listing.fpoFarmer.id,
      farmerName: listing.fpoFarmer.name,
      farmerLocation: listing.fpoFarmer.location,
      quantity,
      unit: listing.unit,
      unitPrice: getProductPrice(listing),
      lineValue: quantity * getProductPrice(listing),
    });
  }

  if (totalQuantity > Number(requirement.quantity)) {
    errors.push(`Combined quantity ${totalQuantity} ${requirement.unit} exceeds the buyer requirement of ${requirement.quantity} ${requirement.unit}.`);
  }
  if (new Set(allocations.map((item) => item.farmerId)).size < 2) {
    errors.push('Include contributions from at least two different sample farmers.');
  }

  return {
    valid: errors.length === 0,
    errors,
    totalQuantity,
    allocations,
  };
}

export function createProcurementRequest(requirement, validation) {
  if (!validation?.valid) throw new Error('Cannot create a request from invalid contributions.');
  const contributions = validation.allocations.map((allocation) => ({ ...allocation }));
  const totalQuantity = contributions.reduce((sum, contribution) => sum + contribution.quantity, 0);
  const estimatedValue = contributions.reduce((sum, contribution) => sum + contribution.lineValue, 0);
  return {
    id: `fpo-request-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    requirement: { ...requirement },
    contributions,
    totalQuantity,
    remainingQuantity: Math.max(0, Number(requirement.quantity) - totalQuantity),
    unit: requirement.unit,
    estimatedValue,
    status: 'requested',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function transitionProcurementRequest(requests, requestId, status) {
  const request = requests.find((item) => item.id === requestId);
  if (!request) throw new Error('Procurement request was not found.');
  const allowedStatuses = STATUS_TRANSITIONS[normalize(request.status)] || [];
  if (!allowedStatuses.includes(normalize(status))) {
    throw new Error(`Cannot change a ${request.status} request to ${status}.`);
  }
  return requests.map((item) => item.id === requestId
    ? { ...item, status, updatedAt: new Date().toISOString() }
    : item);
}

export function readProcurementRequests() {
  const requests = getStorageItem(FPO_REQUESTS_STORAGE_KEY, []);
  return Array.isArray(requests) ? requests : [];
}

export function saveProcurementRequests(requests) {
  const saved = setStorageItem(FPO_REQUESTS_STORAGE_KEY, requests);
  if (saved && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FPO_REQUESTS_UPDATED_EVENT));
  }
  return saved;
}
