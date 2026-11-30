export function getCustomerStorageKey(baseKey, user) {
  const accountId = user?.id || user?.email;
  return accountId
    ? `${baseKey}:${encodeURIComponent(String(accountId))}`
    : baseKey;
}

export function isCustomerOrder(order, user) {
  if (!order || !user) return false;

  const orderCustomerId = order.customerId ?? order.userId ?? order.buyerId;
  if (orderCustomerId != null && String(orderCustomerId).trim()) {
    return user.id != null && String(orderCustomerId) === String(user.id);
  }

  const orderEmail = order.customerEmail ?? order.buyerEmail ?? order.address?.email;
  return Boolean(
    orderEmail &&
    user.email &&
    String(orderEmail).trim().toLowerCase() === String(user.email).trim().toLowerCase()
  );
}

export function normalizeCustomerOrder(order, products = []) {
  const items = (Array.isArray(order.items) ? order.items : []).map((item) => {
    const product = products.find((candidate) => String(candidate.id) === String(item.id));
    const price = Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0);
    const quantity = Number(item.quantity ?? item.qty ?? 0);

    return {
      ...item,
      price,
      quantity,
      unit: item.unit || 'kg',
      farmerName: item.farmerName || item.farmer || product?.farmerName || 'KisanSetu farmer',
      category: item.category || product?.category || 'Other',
      image: item.image || product?.image || '',
    };
  });
  const status = String(order.status || 'pending').trim().toLowerCase().replace(/[\s-]+/g, '_');

  return {
    ...order,
    date: order.createdAt || order.date || '',
    status,
    items,
    total: Number(order.total ?? order.subtotal ?? items.reduce((sum, item) => sum + item.price * item.quantity, 0)),
    savings: Number(order.discount || 0),
    farmer: [...new Set(items.map((item) => item.farmerName).filter(Boolean))].join(', ') || 'KisanSetu farmers',
  };
}

export function getCustomerOrders(orders, user, products = []) {
  if (!Array.isArray(orders) || !user) return [];
  return orders
    .filter((order) => isCustomerOrder(order, user))
    .map((order) => normalizeCustomerOrder(order, products))
    .sort((left, right) => new Date(right.date || 0) - new Date(left.date || 0));
}

export function getCustomerOrderSavings(orders) {
  return orders.reduce((total, order) => total + Number(order.savings || 0), 0);
}

export function getMonthlySpendingSeries(orders, referenceDate = new Date(), monthCount = 6) {
  const buckets = [];

  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    const date = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({
      key,
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
      spending: 0,
      orders: 0,
    });
  }

  const indexByKey = new Map(buckets.map((bucket, index) => [bucket.key, index]));
  orders.forEach((order) => {
    const date = new Date(order.date);
    if (Number.isNaN(date.getTime())) return;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const index = indexByKey.get(key);
    if (index === undefined) return;
    buckets[index].spending += Number(order.total || 0);
    buckets[index].orders += 1;
  });

  return buckets;
}

export function getMostPurchasedCategories(orders, products = []) {
  const counts = new Map();
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const product = products.find((candidate) => String(candidate.id) === String(item.id));
      const category = item.category || product?.category || 'Other';
      counts.set(category, (counts.get(category) || 0) + Number(item.quantity || 0));
    });
  });
  return [...counts.entries()]
    .map(([category, quantity]) => ({ category, quantity }))
    .sort((left, right) => right.quantity - left.quantity);
}
