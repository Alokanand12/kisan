const ORDER_STORAGE_KEY = 'kisansetu_orders';

const ORDER_STATUS_TRANSITIONS = {
  pending: ['Processing', 'Cancelled'],
  processing: ['Shipped', 'Cancelled'],
  shipped: ['Delivered', 'Cancelled'],
};

export function getAllowedFarmerOrderStatuses(status) {
  return ORDER_STATUS_TRANSITIONS[String(status || '').toLowerCase()] || [];
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

export function getFarmerAccountKey(user) {
  if (user?.id) return `id:${normalize(user.id)}`;
  if (user?.email) return `email:${normalize(user.email)}`;
  return `name:${normalize(user?.fullName || user?.name || 'farmer')}`;
}

function getFarmerOwnerValues(user) {
  return new Set(
    [user?.id, user?.email, getFarmerAccountKey(user)]
      .map(normalize)
      .filter(Boolean)
  );
}

function getFarmerEmails(user) {
  return new Set(
    [user?.email, ...(Array.isArray(user?.farmerEmailAliases) ? user.farmerEmailAliases : [])]
      .map(normalize)
      .filter(Boolean)
  );
}

function getFarmerNames(user) {
  return new Set(
    [
      user?.fullName,
      user?.name,
      user?.farmName,
      ...(Array.isArray(user?.farmerNameAliases) ? user.farmerNameAliases : []),
    ]
      .map(normalize)
      .filter(Boolean)
  );
}

export function isFarmerProduct(product, user) {
  if (!product || !user) return false;

  const ownerId = product.ownerId ?? product.farmerId;
  if (ownerId != null && String(ownerId).trim()) {
    return getFarmerOwnerValues(user).has(normalize(ownerId));
  }

  const ownerEmail = product.ownerEmail ?? product.farmerEmail;
  if (ownerEmail) {
    return getFarmerEmails(user).has(normalize(ownerEmail));
  }

  return getFarmerNames(user).has(normalize(product.farmerName));
}

export function getFarmerProducts(products, user) {
  return products.filter((product) => isFarmerProduct(product, user));
}

function isFarmerOrderItem(item, user, ownedProductIds) {
  const ownerId = item.ownerId ?? item.farmerId;
  if (ownerId != null && String(ownerId).trim()) {
    return getFarmerOwnerValues(user).has(normalize(ownerId));
  }

  const ownerEmail = item.ownerEmail ?? item.farmerEmail;
  if (ownerEmail) return getFarmerEmails(user).has(normalize(ownerEmail));

  if (ownedProductIds.has(String(item.id))) return true;
  return getFarmerNames(user).has(normalize(item.farmerName));
}

export function getFarmerOrders(orders, products, user) {
  const ownedProductIds = new Set(products.map((product) => String(product.id)));

  return orders.flatMap((order) => {
    const items = (Array.isArray(order.items) ? order.items : [])
      .filter((item) => isFarmerOrderItem(item, user, ownedProductIds));
    if (items.length === 0) return [];

    const amount = items.reduce(
      (sum, item) => sum + Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * Number(item.quantity || 0),
      0
    );
    const units = new Set(items.map((item) => item.unit || 'kg'));
    const quantity = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    return [{
      id: order.id,
      customerName: order.address?.name || order.customerName || 'Marketplace buyer',
      productName: items.map((item) => item.name).join(', '),
      quantity,
      unit: units.size === 1 ? [...units][0] : 'items',
      amount,
      date: order.createdAt || order.date || '',
      status: order.status || 'Processing',
      items,
    }];
  });
}

function isCancelled(order) {
  return String(order.status || '').toLowerCase() === 'cancelled';
}

function getLocalDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getSalesSeries(orders, range = 'monthly', referenceDate = new Date()) {
  const bucketCount = range === 'weekly' ? 7 : range === 'yearly' ? 5 : 6;
  const buckets = [];

  for (let index = bucketCount - 1; index >= 0; index -= 1) {
    const date = new Date(referenceDate);
    if (range === 'weekly') {
      date.setDate(date.getDate() - index);
      buckets.push({
        key: getLocalDateKey(date),
        label: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        sales: 0,
        orders: 0,
      });
    } else if (range === 'yearly') {
      date.setFullYear(date.getFullYear() - index, 0, 1);
      buckets.push({ key: String(date.getFullYear()), label: String(date.getFullYear()), sales: 0, orders: 0 });
    } else {
      date.setDate(1);
      date.setMonth(date.getMonth() - index);
      buckets.push({
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('en-IN', { month: 'short' }),
        sales: 0,
        orders: 0,
      });
    }
  }

  const indexByKey = new Map(buckets.map((bucket, index) => [bucket.key, index]));
  orders.forEach((order) => {
    if (isCancelled(order)) return;
    const date = new Date(order.date);
    if (Number.isNaN(date.getTime())) return;
    const key = range === 'weekly'
      ? getLocalDateKey(date)
      : range === 'yearly'
        ? String(date.getFullYear())
        : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const index = indexByKey.get(key);
    if (index === undefined) return;
    buckets[index].sales += order.amount;
    buckets[index].orders += 1;
  });

  return buckets;
}

export function getProductPerformance(orders) {
  const performance = new Map();
  orders.forEach((order) => {
    if (isCancelled(order)) return;
    order.items.forEach((item) => {
      const current = performance.get(item.id) || { id: item.id, name: item.name, quantity: 0, sales: 0 };
      current.quantity += Number(item.quantity || 0);
      current.sales += Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * Number(item.quantity || 0);
      performance.set(item.id, current);
    });
  });
  return [...performance.values()].sort((a, b) => b.quantity - a.quantity);
}

export function getMonthSales(orders, year, month) {
  return orders.reduce((sum, order) => {
    if (isCancelled(order)) return sum;
    const date = new Date(order.date);
    return date.getFullYear() === year && date.getMonth() === month
      ? sum + order.amount
      : sum;
  }, 0);
}

export function exportFarmerSalesCsv(orders, farmerName) {
  const escapeCell = (value) => {
    const text = String(value ?? '');
    const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safeText.replace(/"/g, '""')}"`;
  };
  const rows = [
    ['Order ID', 'Date', 'Buyer', 'Products', 'Quantity', 'Amount (INR)', 'Status'],
    ...orders.map((order) => [
      order.id,
      order.date,
      order.customerName,
      order.productName,
      `${order.quantity} ${order.unit}`,
      order.amount.toFixed(2),
      order.status,
    ]),
  ];
  const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${normalize(farmerName).replace(/[^a-z0-9]+/g, '-') || 'farmer'}-sales-report.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { ORDER_STORAGE_KEY };
