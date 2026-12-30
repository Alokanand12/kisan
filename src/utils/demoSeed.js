import initialProducts from '../data/products';
import { setStorageItem } from './storage';

export const DEMO_CREDENTIALS = [
  { role: 'Farmer', email: 'farmer@demo.local', password: 'demo123' },
  { role: 'Customer', email: 'customer@demo.local', password: 'demo123' },
  { role: 'Bulk Buyer', email: 'bulk@demo.local', password: 'demo123' },
  { role: 'FPO', email: 'fpo@demo.local', password: 'demo123' },
  { role: 'Admin', email: 'admin@demo.local', password: 'demo123' },
];

const now = Date.now();
const date = (daysAgo) => new Date(now - daysAgo * 86400000).toISOString();

export function loadDemoData() {
  const accounts = [
    { id: 'demo-farmer', role: 'farmer', fullName: 'Rajesh Kumar', name: 'Rajesh Kumar', email: 'farmer@demo.local', mobile: '9000000001', password: 'demo123', status: 'active', state: 'Maharashtra', district: 'Pune', village: 'Pune District', farmName: 'Rajesh Organic Farm', farmingCategory: 'Vegetables', createdAt: date(40) },
    { id: 'demo-customer', role: 'customer', fullName: 'Priya Customer', name: 'Priya Customer', email: 'customer@demo.local', mobile: '9000000002', password: 'demo123', status: 'active', state: 'Maharashtra', district: 'Pune', deliveryAddress: 'FC Road, Pune', createdAt: date(35) },
    { id: 'demo-bulk', role: 'bulk', fullName: 'Bulk Buyer Contact', name: 'Bulk Buyer Contact', businessName: 'FreshBasket Wholesale', email: 'bulk@demo.local', mobile: '9000000003', password: 'demo123', status: 'active', state: 'Maharashtra', district: 'Pune', businessAddress: 'Pune Wholesale Market', createdAt: date(30) },
    { id: 'demo-fpo', role: 'fpo', fullName: 'Pune Farmer FPO', name: 'Pune Farmer FPO', businessName: 'Pune Farmer FPO', fpoName: 'Pune Farmer FPO', registrationNumber: 'FPO-DEMO-26033', memberCount: 3, email: 'fpo@demo.local', mobile: '9000000004', password: 'demo123', status: 'active', state: 'Maharashtra', district: 'Pune', createdAt: date(25) },
    { id: 'demo-admin', role: 'admin', fullName: 'Demo Admin', name: 'Demo Admin', email: 'admin@demo.local', mobile: '9000000005', password: 'demo123', status: 'active', createdAt: date(20) },
  ];
  const products = initialProducts.slice(0, 5).map((product, index) => ({
    ...product,
    id: `demo-product-${index + 1}`,
    farmerId: 'demo-farmer',
    ownerId: 'demo-farmer',
    farmerName: 'Rajesh Kumar',
    farmerVillage: 'Pune District',
    location: 'Maharashtra',
    harvestDate: date(index + 2).slice(0, 10),
    batchNumber: `DEMO-BATCH-${index + 1}`,
    packingDate: date(index + 1).slice(0, 10),
    qualityGrade: 'A',
    certification: 'Demo traceability sample',
    farmingMethod: 'Natural',
    status: 'Active',
    moderationStatus: 'approved',
    approvalStatus: 'approved',
  }));
  const orders = Array.from({ length: 12 }, (_, index) => ({
    id: `ORD-DEMO-${String(index + 1).padStart(2, '0')}`,
    customerId: index % 3 === 0 ? 'demo-bulk' : 'demo-customer',
    customerEmail: index % 3 === 0 ? 'bulk@demo.local' : 'customer@demo.local',
    customerName: index % 3 === 0 ? 'FreshBasket Wholesale' : 'Priya Customer',
    items: [{ id: products[index % products.length].id, productId: products[index % products.length].id, name: products[index % products.length].name, price: products[index % products.length].price, quantity: 2 + (index % 4), unit: products[index % products.length].unit || 'kg', farmerName: 'Rajesh Kumar', ownerId: 'demo-farmer' }],
    subtotal: (2 + (index % 4)) * products[index % products.length].price,
    total: (2 + (index % 4)) * products[index % products.length].price + 50,
    status: ['Processing', 'Shipped', 'Delivered', 'Cancelled'][index % 4],
    createdAt: date(index + 1),
    isDemo: true,
  }));
  const shipmentStatuses = ['order_placed', 'order_confirmed', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'];
  const shipments = shipmentStatuses.map((status, index) => ({
    id: `SHP-DEMO-${index + 1}`,
    trackingNumber: `TRK-DEMO-${index + 1}`,
    orderId: orders[index].id,
    orderIds: [orders[index].id],
    customerId: orders[index].customerId,
    customerName: orders[index].customerName,
    customerEmail: orders[index].customerEmail,
    farmerId: 'demo-farmer',
    farmerIds: ['demo-farmer'],
    farmerName: 'Rajesh Kumar',
    items: orders[index].items,
    subtotal: orders[index].subtotal,
    total: orders[index].total,
    status,
    statusHistory: [{ status, timestamp: date(index), note: 'Demo shipment status' }],
    pickupAddress: { street: 'Pune District Farm', city: 'Pune', state: 'Maharashtra' },
    deliveryAddress: { street: 'FC Road', city: 'Pune', state: 'Maharashtra', pincode: '411004' },
    createdAt: date(index + 1),
    updatedAt: date(index),
    isDemo: true,
  }));
  const rfqs = [
    { id: 'RFQ-DEMO-1', crop: 'Tomato', quantity: 100, unit: 'kg', deliveryDate: date(-10).slice(0, 10), deliveryLocation: 'Pune', maxPrice: 40, buyerId: 'demo-bulk', buyerName: 'FreshBasket Wholesale', buyerEmail: 'bulk@demo.local', status: 'Open', createdAt: date(3), quotes: [] },
    { id: 'RFQ-DEMO-2', crop: 'Onion', quantity: 150, unit: 'kg', deliveryDate: date(-8).slice(0, 10), deliveryLocation: 'Mumbai', maxPrice: 35, buyerId: 'demo-bulk', buyerName: 'FreshBasket Wholesale', buyerEmail: 'bulk@demo.local', status: 'Quoted', createdAt: date(2), quotes: [{ id: 'QUOTE-DEMO-2', sellerId: 'demo-fpo', sellerRole: 'fpo', sellerName: 'Pune Farmer FPO', price: 32, quantity: 150, deliveryDate: date(-8).slice(0, 10), status: 'Quoted', createdAt: date(1) }] },
    { id: 'RFQ-DEMO-3', crop: 'Potato', quantity: 80, unit: 'kg', deliveryDate: date(-5).slice(0, 10), deliveryLocation: 'Nashik', maxPrice: 30, buyerId: 'demo-bulk', buyerName: 'FreshBasket Wholesale', buyerEmail: 'bulk@demo.local', status: 'Accepted', createdAt: date(4), quotes: [{ id: 'QUOTE-DEMO-3', sellerId: 'demo-fpo', sellerRole: 'fpo', sellerName: 'Pune Farmer FPO', price: 27, quantity: 80, deliveryDate: date(-5).slice(0, 10), status: 'Accepted', createdAt: date(3) }] },
  ];
  const members = [
    { id: 'member-1', fpoId: 'demo-fpo', name: 'Ravi Patil', village: 'Khed', crop: 'Tomato' },
    { id: 'member-2', fpoId: 'demo-fpo', name: 'Meena Jadhav', village: 'Junnar', crop: 'Onion' },
    { id: 'member-3', fpoId: 'demo-fpo', name: 'Sagar More', village: 'Baramati', crop: 'Potato' },
  ];
  const lots = [{ id: 'lot-demo-1', fpoId: 'demo-fpo', crop: 'Tomato', quantity: 300, unit: 'kg', price: 30, contributions: [{ memberId: 'member-1', name: 'Ravi Patil', quantity: 150 }, { memberId: 'member-2', name: 'Meena Jadhav', quantity: 100 }, { memberId: 'member-3', name: 'Sagar More', quantity: 50 }], createdAt: date(2) }];
  products.push({ id: 'demo-fpo-lot', name: 'Tomato - Collective FPO Lot', crop: 'Tomato', category: 'Vegetables', price: 30, pricePerUnit: 30, quantity: 300, stock: 300, unit: 'kg', status: 'Active', moderationStatus: 'approved', approvalStatus: 'approved', farmerName: 'Pune Farmer FPO', ownerId: 'demo-fpo', fpoId: 'demo-fpo', fpoLot: true, fpoName: 'Pune Farmer FPO', contributions: lots[0].contributions, description: 'Demo collective lot from Pune Farmer FPO.' });
  const reviews = [
    { id: 'review-demo-1', productId: products[0].id, productName: products[0].name, farmerName: 'Rajesh Kumar', userId: 'demo-customer', userName: 'Priya Customer', rating: 5, title: 'Fresh produce', comment: 'Fresh and well packed.', createdAt: date(2), isVisible: true },
    { id: 'review-demo-2', productId: products[1].id, productName: products[1].name, farmerName: 'Rajesh Kumar', userId: 'demo-bulk', userName: 'FreshBasket Wholesale', rating: 4, title: 'Good bulk quality', comment: 'Good quality for bulk use.', createdAt: date(1), isVisible: true },
  ];
  const disputes = [
    { id: 'dispute-demo-1', orderId: orders[1].id, type: 'Quantity dispute', status: 'Open', description: 'Demo quantity dispute entry.', createdAt: date(2) },
    { id: 'dispute-demo-2', orderId: orders[5].id, type: 'Late delivery', status: 'Under review', description: 'Demo delivery dispute awaiting review.', createdAt: date(4) },
    { id: 'dispute-demo-3', orderId: orders[9].id, type: 'Quality issue', status: 'Resolved', description: 'Demo quality dispute resolved with a replacement.', createdAt: date(6) },
  ];
  const verifications = { 'demo-farmer': { phoneVerified: true, farmVerified: true, identityVerified: true, status: 'verified', updatedAt: date(1) } };
  const data = {
    kisansetu_demo_users: accounts,
    kisansetu_user: accounts[4],
    kisansetu_products: products,
    kisansetu_products_version: 2,
    kisansetu_orders: orders,
    kisansetu_shipments: shipments,
    kisansetu_rfqs: rfqs,
    kisansetu_fpo_members: members,
    kisansetu_fpo_lots: lots,
    kisansetu_reviews: reviews,
    kisansetu_disputes: disputes,
    kisansetu_farmer_verifications: verifications,
    kisansetu_saved_addresses: [{ id: 'addr-demo-1', name: 'Priya Customer', type: 'home', street: 'FC Road', city: 'Pune', state: 'Maharashtra', pincode: '411004', phone: '9000000002', isDefault: true }],
    kisansetu_admin_notifications: [{ id: 'admin-demo-1', title: 'Demo data loaded', message: 'Ready demo dashboards are available.', type: 'system', time: date(0), read: false }],
  };
  Object.entries(data).forEach(([key, value]) => setStorageItem(key, value));
  window.dispatchEvent(new Event('kisansetu:orders-updated'));
  window.dispatchEvent(new Event('kisansetu:rfqs-updated'));
  window.dispatchEvent(new Event('kisansetu:users-updated'));
  return accounts;
}

export function resetDemoData() {
  Object.keys(localStorage).filter((key) => key.startsWith('kisansetu_')).forEach((key) => localStorage.removeItem(key));
  setStorageItem('kisansetu_products_version', 2);
  window.dispatchEvent(new Event('kisansetu:orders-updated'));
  window.dispatchEvent(new Event('kisansetu:rfqs-updated'));
  window.dispatchEvent(new Event('kisansetu:users-updated'));
}
