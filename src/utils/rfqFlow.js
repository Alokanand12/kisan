import { getStorageItem, setStorageItem } from './storage';

export const RFQ_STORAGE_KEY = 'kisansetu_rfqs';
export const RFQ_UPDATED_EVENT = 'kisansetu:rfqs-updated';

export function readRfqs() {
  const value = getStorageItem(RFQ_STORAGE_KEY, []);
  return Array.isArray(value) ? value : [];
}

export function saveRfqs(rfqs) {
  const saved = setStorageItem(RFQ_STORAGE_KEY, rfqs);
  if (saved && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(RFQ_UPDATED_EVENT));
  }

  return saved;
}

function normalizeText(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function findFarmerProductForQuote(user, crop) {
  if (String(user?.role || '').toLowerCase() !== 'farmer') return null;
  const products = getStorageItem('kisansetu_products', []);
  if (!Array.isArray(products)) return null;
  const farmerId = String(user?.id || user?.email || '');
  const cropName = normalizeText(crop);
  if (!farmerId || !cropName) return null;
  return products.find((product) => {
    const ownerId = product?.ownerId ?? product?.farmerId;
    if (String(ownerId || '') !== farmerId) return false;
    const productCrop = normalizeText(product?.crop);
    const productName = normalizeText(product?.name);
    return productCrop === cropName
      || productName === cropName
      || productName.startsWith(`${cropName} -`)
      || productName.startsWith(`${cropName} `);
  }) || null;
}

export function createRfq(user, form) {
  return {
    id: `RFQ-${Date.now()}`,
    crop: form.crop.trim(),
    quantity: Number(form.quantity),
    unit: form.unit || 'kg',
    deliveryDate: form.deliveryDate,
    deliveryLocation: form.deliveryLocation.trim(),
    maxPrice: Number(form.maxPrice),
    buyerId: user?.id || user?.email || '',
    buyerName: user?.fullName || user?.name || user?.businessName || 'Bulk buyer',
    buyerEmail: user?.email || '',
    status: 'Open',
    createdAt: new Date().toISOString(),
    quotes: [],
  };
}

export function addQuote(rfqId, quote, user) {
  const rfqs = readRfqs();
  const rfq = rfqs.find((item) => item.id === rfqId);
  const matchedProduct = rfq ? findFarmerProductForQuote(user, rfq.crop) : null;
  const next = rfqs.map((rfq) => rfq.id === rfqId ? {
    ...rfq,
    status: 'Quoted',
    quotes: [
      ...(Array.isArray(rfq.quotes) ? rfq.quotes : []),
      {
        id: `QUOTE-${Date.now()}`,
        sellerId: user?.id || user?.email || '',
        sellerRole: user?.role || '',
        sellerName: user?.fullName || user?.name || user?.businessName || 'Seller',
        productId: matchedProduct?.id || '',
        price: Number(quote.price),
        quantity: Number(quote.quantity),
        deliveryDate: quote.deliveryDate,
        status: 'Quoted',
        createdAt: new Date().toISOString(),
      },
    ],
  } : rfq);
  return saveRfqs(next) ? next : null;
}

export function acceptQuote(rfqId, quoteId, buyer) {
  const rfqs = readRfqs();
  const rfq = rfqs.find((item) => item.id === rfqId);
  const quote = rfq?.quotes?.find((item) => item.id === quoteId);
  if (!rfq || !quote) return { success: false, error: 'RFQ or quote not found.' };
  const nextRfqs = rfqs.map((item) => item.id === rfqId ? {
    ...item,
    status: 'Accepted',
    quotes: item.quotes.map((entry) => entry.id === quoteId
      ? { ...entry, status: 'Accepted', acceptedAt: new Date().toISOString() }
      : entry),
  } : item);
  if (!saveRfqs(nextRfqs)) return { success: false, error: 'RFQ could not be saved.' };

  const products = getStorageItem('kisansetu_products', []);
  const safeProducts = Array.isArray(products) ? products : [];
  const matchingProduct = safeProducts.find((product) => {
    const ownerId = product.ownerId ?? product.farmerId ?? product.fpoId;
    const crop = String(product.crop || product.category || product.name || '').toLowerCase();
    return String(ownerId || '') === String(quote.sellerId || '')
      && (crop.includes(String(rfq.crop || '').toLowerCase())
        || String(rfq.crop || '').toLowerCase().includes(crop));
  });
  const orderItemId = quote.productId || matchingProduct?.id || `rfq-${rfq.id}-${quote.id}`;
  const order = {
    id: `ORD-RFQ-${Date.now()}`,
    customerId: buyer?.id || rfq.buyerId,
    customerEmail: buyer?.email || rfq.buyerEmail,
    customerName: buyer?.fullName || buyer?.name || rfq.buyerName,
    items: [{
      id: orderItemId,
      productId: orderItemId,
      name: matchingProduct?.name || rfq.crop,
      crop: rfq.crop,
      price: quote.price,
      quantity: quote.quantity,
      unit: rfq.unit,
      farmerName: quote.sellerName,
      ownerId: quote.sellerId,
      sellerRole: quote.sellerRole,
      isRfq: true,
      image: matchingProduct?.image || '',
    }],
    subtotal: quote.price * quote.quantity,
    total: quote.price * quote.quantity,
    status: 'Processing',
    createdAt: new Date().toISOString(),
    rfqId,
    quoteId,
    isDemo: true,
  };
  const orders = getStorageItem('kisansetu_orders', []);
  const safeOrders = Array.isArray(orders) ? orders : [];
  if (!setStorageItem('kisansetu_orders', [order, ...safeOrders])) {
    return { success: false, error: 'Order could not be saved.' };
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kisansetu:orders-updated'));
  return { success: true, order };
}

export function closeRfq(rfqId) {
  const next = readRfqs().map((rfq) => rfq.id === rfqId ? { ...rfq, status: 'Closed', closedAt: new Date().toISOString() } : rfq);
  return saveRfqs(next) ? next : null;
}
