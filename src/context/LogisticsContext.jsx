import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { demoDeliveryPartners, getAllCoverageAreas, getAllSpecializations, getAllVehicleTypes } from '../data/demoDeliveryPartners';
import {
  calculateShippingEstimate,
  estimateRouteDistanceKm,
  normalizeLogisticsAddress,
} from '../utils/logisticsCalculations';

// 11-status delivery workflow with valid transitions
const DELIVERY_STATUSES = [
  { value: 'order_placed', label: 'Order Placed', color: '#6b7280', icon: 'Package' },
  { value: 'order_confirmed', label: 'Order Confirmed', color: '#3b82f6', icon: 'CheckCircle' },
  { value: 'assigned', label: 'Assigned to Partner', color: '#8b5cf6', icon: 'UserCheck' },
  { value: 'picked_up', label: 'Picked Up', color: '#f59e0b', icon: 'PackageCheck' },
  { value: 'in_transit', label: 'In Transit', color: '#06b6d4', icon: 'Truck' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: '#14b8a6', icon: 'MapPin' },
  { value: 'attempted', label: 'Delivery Attempted', color: '#f97316', icon: 'AlertTriangle' },
  { value: 'delivered', label: 'Delivered', color: '#22c55e', icon: 'CheckCircle2' },
  { value: 'failed', label: 'Delivery Failed', color: '#ef4444', icon: 'XCircle' },
  { value: 'returned', label: 'Returned', color: '#6366f1', icon: 'RotateCcw' },
  { value: 'cancelled', label: 'Cancelled', color: '#9ca3af', icon: 'Ban' },
];

// Valid status transitions - key is current status, value is array of valid next statuses
const VALID_TRANSITIONS = {
  order_placed: ['order_confirmed', 'cancelled'],
  order_confirmed: ['assigned', 'cancelled'],
  assigned: ['picked_up', 'cancelled'],
  picked_up: ['in_transit', 'returned', 'cancelled'],
  in_transit: ['out_for_delivery', 'returned', 'cancelled'],
  out_for_delivery: ['delivered', 'attempted', 'returned', 'cancelled'],
  attempted: ['out_for_delivery', 'returned', 'cancelled'],
  delivered: ['returned'], // Can be returned after delivery
  failed: ['out_for_delivery', 'returned', 'cancelled'],
  returned: ['order_confirmed', 'cancelled'], // Can restart or cancel
  cancelled: [], // Terminal state
};

// Default delivery charges configuration
const DEFAULT_DELIVERY_CHARGES = {
  baseCharge: 50,
  perKmCharge: 10,
  perKgCharge: 5,
  minimumCharge: 40,
  maximumCharge: 500,
  codCharge: 25,
  insuranceRate: 0.01,
  serviceTypeMultipliers: {
    standard: 1.0,
    express: 1.5,
    same_day: 2.5,
    scheduled: 1.2,
    cold_chain: 2.0,
    bulk: 0.8,
  },
  distanceSlabs: [
    { min: 0, max: 10, multiplier: 1.0 },
    { min: 10, max: 50, multiplier: 1.2 },
    { min: 50, max: 100, multiplier: 1.5 },
    { min: 100, max: 200, multiplier: 1.8 },
    { min: 200, max: 9999, multiplier: 2.0 },
  ],
  weightSlabs: [
    { min: 0, max: 5, multiplier: 1.0 },
    { min: 5, max: 10, multiplier: 1.2 },
    { min: 10, max: 20, multiplier: 1.5 },
    { min: 20, max: 50, multiplier: 1.8 },
    { min: 50, max: 9999, multiplier: 2.0 },
  ],
};

const STORAGE_KEYS = {
  SHIPMENTS: 'kisansetu_shipments',
  DELIVERY_PARTNERS: 'kisansetu_delivery_partners',
  NOTIFICATIONS: 'kisansetu_logistics_notifications',
  ANALYTICS_CACHE: 'kisansetu_analytics_cache',
  DELIVERY_CHARGES: 'kisansetu_delivery_charges',
  ROUTE_PLANS: 'kisansetu_route_plans',
};

const LogisticsContext = createContext(null);
const ACTIVE_SHIPMENT_STATUSES = ['assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'attempted'];
const TERMINAL_SHIPMENT_STATUSES = ['delivered', 'failed', 'returned', 'cancelled'];

function normalizeShipmentStatus(status) {
  const value = String(status || '').toLowerCase().replace(/[\s-]+/g, '_');
  if (value === 'pending' || value === 'processing') return 'order_placed';
  if (value === 'pending_assignment') return 'order_confirmed';
  if (value === 'shipped') return 'in_transit';
  if (value === 'completed') return 'delivered';
  return DELIVERY_STATUSES.some((entry) => entry.value === value) ? value : 'order_placed';
}

function normalizeShipmentRecord(record = {}) {
  const rawCreatedAt = record.createdAt || record.shippingDate || new Date().toISOString();
  const orderReference = String(record.orderId || record.orderIds?.[0] || '');
  const originalCreatedAt = new Date(rawCreatedAt).getTime();
  const seedSuffix = Number(orderReference.slice(-2));
  const shouldRefreshLegacyDemoDate = orderReference.startsWith('ORD-2024-')
    && Number.isFinite(originalCreatedAt)
    && new Date(originalCreatedAt).getFullYear() <= 2024;
  const refreshedCreatedAt = shouldRefreshLegacyDemoDate
    ? new Date(Date.now() - (1 + (Number.isFinite(seedSuffix) ? seedSuffix % 5 : 1)) * 24 * 60 * 60 * 1000).getTime()
    : originalCreatedAt;
  const shiftTimestamp = (value) => {
    if (!value) return null;
    const timestamp = new Date(value).getTime();
    if (!Number.isFinite(timestamp)) return null;
    return new Date(timestamp + (shouldRefreshLegacyDemoDate ? refreshedCreatedAt - originalCreatedAt : 0)).toISOString();
  };
  const createdAt = Number.isFinite(refreshedCreatedAt) ? new Date(refreshedCreatedAt).toISOString() : new Date().toISOString();
  const status = normalizeShipmentStatus(record.status);
  const items = Array.isArray(record.items) ? record.items : [];
  const farmerIds = [...new Set([
    ...(Array.isArray(record.farmerIds) ? record.farmerIds : []),
    record.farmerId,
    ...items.map((item) => item.farmerId ?? item.ownerId),
  ].filter((id) => id !== undefined && id !== null).map(String))];
  const farmerNames = [...new Set([
    ...(Array.isArray(record.farmerNames) ? record.farmerNames : []),
    record.farmerName,
    ...items.map((item) => item.farmerName || item.farmer),
  ].filter(Boolean))];
  const assignedPartnerId = record.assignedPartnerId ?? record.partnerId ?? null;
  const assignedPartnerName = record.assignedPartnerName || record.partnerName || '';
  const deliveryAddress = normalizeLogisticsAddress(
    record.deliveryAddress || record.shippingAddress,
    'Delivery address pending',
  );
  const pickupAddress = normalizeLogisticsAddress(
    record.pickupAddress || record.pickupLocation,
    'Pickup location pending',
  );
  const actualPickup = shiftTimestamp(record.actualPickup || record.pickupTime || null);
  const actualDelivery = shiftTimestamp(record.actualDelivery || record.actualDeliveryDate || record.actualDeliveryTime || record.deliveredAt || null);
  const estimatedDeliveryDate = shiftTimestamp(record.estimatedDeliveryDate || record.estimatedDelivery || null);
  const proof = record.proofOfDelivery;
  const statusHistory = Array.isArray(record.statusHistory)
    ? record.statusHistory.map((entry) => ({
      ...entry,
      status: normalizeShipmentStatus(entry.status),
      timestamp: shiftTimestamp(entry.timestamp),
    }))
    : [{ status: 'order_placed', timestamp: createdAt, note: 'Order received in the demo logistics queue' }];

  return {
    ...record,
    id: String(record.id || generateShipmentId()),
    trackingNumber: record.trackingNumber || generateTrackingNumber(),
    orderId: String(record.orderId || record.orderIds?.[0] || ''),
    orderIds: [...new Set([record.orderId, ...(Array.isArray(record.orderIds) ? record.orderIds : [])].filter(Boolean).map(String))],
    customerId: record.customerId ?? record.userId ?? null,
    customerName: record.customerName || record.customer || deliveryAddress.name || 'Customer',
    customerPhone: record.customerPhone || deliveryAddress.phone || '',
    customerEmail: record.customerEmail || '',
    farmerId: record.farmerId ?? farmerIds[0] ?? null,
    farmerIds,
    farmerName: record.farmerName || farmerNames.join(', ') || 'Farmer details pending',
    farmerNames,
    items,
    status,
    statusHistory,
    assignedPartnerId,
    partnerId: assignedPartnerId,
    assignedPartnerName,
    partnerName: assignedPartnerName,
    carrier: record.carrier || record.deliveryPartner || assignedPartnerName || 'KisanSetu Demo Courier',
    pickupAddress,
    deliveryAddress,
    pickupLocation: record.pickupLocation || pickupAddress,
    deliveryLocation: record.deliveryLocation || deliveryAddress,
    deliveryCharge: Number(record.deliveryCharge ?? record.shippingCost ?? record.deliveryFee ?? 0) || 0,
    shippingCost: Number(record.shippingCost ?? record.deliveryCharge ?? record.deliveryFee ?? 0) || 0,
    distance: Number(record.distance ?? record.distanceKm ?? 0) || 0,
    weight: Number(record.weight ?? record.weightKg ?? items.reduce((sum, item) => sum + (Number(item.weight) || Number(item.quantity) || 0), 0)) || 0,
    serviceType: record.serviceType || 'standard',
    createdAt,
    estimatedPickup: shiftTimestamp(record.estimatedPickup),
    shippingDate: shiftTimestamp(record.shippingDate) || actualPickup || createdAt,
    updatedAt: shiftTimestamp(record.updatedAt) || createdAt,
    actualPickup,
    pickupTime: actualPickup,
    actualDelivery,
    actualDeliveryDate: actualDelivery,
    actualDeliveryTime: actualDelivery,
    estimatedDelivery: estimatedDeliveryDate,
    estimatedDeliveryDate,
    proofOfDelivery: typeof proof === 'string' ? { signature: proof } : (proof || {}),
    isDemo: Boolean(record.isDemo || String(record.orderId || '').startsWith('ORD-2024-')),
    isMultiFarmer: record.isMultiFarmer ?? farmerIds.length > 1,
  };
}

function getOrderStatusForShipment(status) {
  if (status === 'delivered') return 'Delivered';
  if (status === 'cancelled') return 'Cancelled';
  if (['picked_up', 'in_transit', 'out_for_delivery', 'attempted', 'failed', 'returned'].includes(status)) return 'Shipped';
  return 'Processing';
}

function normalizePartnerRecord(partner = {}) {
  const isActive = partner.isActive ?? partner.status !== 'inactive';
  return {
    ...partner,
    status: isActive ? (partner.status === 'on_delivery' ? 'on_delivery' : 'active') : 'inactive',
    isActive: Boolean(isActive),
    coverageAreas: Array.isArray(partner.coverageAreas)
      ? partner.coverageAreas
      : (Array.isArray(partner.serviceAreas) ? partner.serviceAreas : []),
    serviceAreas: Array.isArray(partner.serviceAreas)
      ? partner.serviceAreas
      : (Array.isArray(partner.coverageAreas) ? partner.coverageAreas : []),
    name: partner.name || 'Demo delivery partner',
    phone: partner.phone || '',
    email: partner.email || '',
    vehicleNumber: partner.vehicleNumber || '',
    currentLoad: Number(partner.currentLoad) || 0,
    capacity: Number(partner.capacity) || 5,
    totalDeliveries: Number(partner.totalDeliveries) || 0,
    successfulDeliveries: Number(partner.successfulDeliveries) || 0,
    cancelledDeliveries: Number(partner.cancelledDeliveries) || 0,
    failedDeliveries: Number(partner.failedDeliveries) || 0,
    earnings: partner.earnings || { today: 0, thisWeek: 0, thisMonth: 0, total: 0 },
  };
}

// Generate unique shipment ID
const generateShipmentId = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `SHP-${year}${month}${day}-${random}`;
};

// Generate tracking number
const generateTrackingNumber = () => {
  const prefix = 'TRK';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${timestamp}${random}`;
};

// Create initial demo shipments from orders
const createInitialShipments = () => {
  const demoShipments = [
    {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: 'ORD-2024-001234',
      orderIds: ['ORD-2024-001234'],
      customerId: 2,
      customerName: 'Priya Sharma',
      customerPhone: '+91 98765 43211',
      customerEmail: 'priya.sharma@email.com',
      farmerId: 1,
      farmerName: 'Green Fields Farm',
      items: [
        { name: 'Organic Tomatoes (1kg)', quantity: 5, price: 80, farmer: 'Green Fields Farm' },
        { name: 'Fresh Wheat Flour (5kg)', quantity: 2, price: 180, farmer: 'Golden Grains' },
      ],
      subtotal: 760,
      deliveryFee: 50,
      tax: 72.8,
      total: 882.8,
      status: 'delivered',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-25T10:30:00', note: 'Order placed by customer' },
        { status: 'order_confirmed', timestamp: '2024-12-25T10:35:00', note: 'Order confirmed by farmer' },
        { status: 'assigned', timestamp: '2024-12-25T14:00:00', note: 'Assigned to Rajesh Kumar', partnerId: 'DP-001' },
        { status: 'picked_up', timestamp: '2024-12-26T09:00:00', note: 'Picked up from farm' },
        { status: 'in_transit', timestamp: '2024-12-26T09:30:00', note: 'En route to distribution center' },
        { status: 'out_for_delivery', timestamp: '2024-12-27T10:00:00', note: 'Out for delivery' },
        { status: 'delivered', timestamp: '2024-12-27T14:20:00', note: 'Delivered to customer', deliveredBy: 'DP-001', proofOfDelivery: 'signature' },
      ],
      assignedPartnerId: 'DP-001',
      assignedPartnerName: 'Rajesh Kumar',
      pickupAddress: 'Green Fields Farm, Village Kavitha, Taluka Dholka, Ahmedabad, Gujarat',
      deliveryAddress: 'Flat 302, Sunrise Apartments, Satellite, Ahmedabad, Gujarat',
      pickupCoordinates: { lat: 22.7196, lng: 72.2639 },
      deliveryCoordinates: { lat: 23.0225, lng: 72.5714 },
      estimatedPickup: '2024-12-26T08:00:00',
      actualPickup: '2024-12-26T09:00:00',
      estimatedDelivery: '2024-12-27T16:00:00',
      actualDelivery: '2024-12-27T14:20:00',
      distance: 28.5,
      deliveryCharge: 50,
      paymentStatus: 'paid',
      paymentMethod: 'upi',
      notes: 'Customer requested morning delivery',
      isMultiFarmer: true,
      createdAt: '2024-12-25T10:30:00',
      updatedAt: '2024-12-27T14:20:00',
    },
    {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: 'ORD-2024-001235',
      orderIds: ['ORD-2024-001235'],
      customerId: 4,
      customerName: 'Amit Patel',
      customerPhone: '+91 98765 43213',
      customerEmail: 'amit.patel@email.com',
      farmerId: 3,
      farmerName: 'Tropical Orchards',
      items: [
        { name: 'Alphonso Mangoes (1kg)', quantity: 3, price: 320, farmer: 'Tropical Orchards' },
      ],
      subtotal: 960,
      deliveryFee: 0,
      tax: 172.8,
      total: 1032.8,
      status: 'in_transit',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-27T14:15:00', note: 'Order placed by customer' },
        { status: 'order_confirmed', timestamp: '2024-12-27T14:20:00', note: 'Order confirmed by farmer' },
        { status: 'assigned', timestamp: '2024-12-27T15:00:00', note: 'Assigned to Priya Sharma', partnerId: 'DP-002' },
        { status: 'picked_up', timestamp: '2024-12-28T08:30:00', note: 'Picked up from orchard' },
        { status: 'in_transit', timestamp: '2024-12-28T09:00:00', note: 'En route to customer' },
      ],
      assignedPartnerId: 'DP-002',
      assignedPartnerName: 'Priya Sharma',
      pickupAddress: 'Tropical Orchards, Village Vaso, Taluka Kheda, Gujarat',
      deliveryAddress: 'B-45, Green Valley Society, Thaltej, Ahmedabad, Gujarat',
      pickupCoordinates: { lat: 22.7558, lng: 72.6857 },
      deliveryCoordinates: { lat: 23.0597, lng: 72.5079 },
      estimatedPickup: '2024-12-28T08:00:00',
      actualPickup: '2024-12-28T08:30:00',
      estimatedDelivery: '2024-12-28T18:00:00',
      actualDelivery: null,
      distance: 42.3,
      deliveryCharge: 0,
      paymentStatus: 'paid',
      paymentMethod: 'card',
      notes: '',
      isMultiFarmer: false,
      createdAt: '2024-12-27T14:15:00',
      updatedAt: '2024-12-28T09:00:00',
    },
    {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: 'ORD-2024-001236',
      orderIds: ['ORD-2024-001236'],
      customerId: 6,
      customerName: 'Wholesale Mart',
      customerPhone: '+91 98765 43215',
      customerEmail: 'procurement@wholesalemart.com',
      farmerId: 1,
      farmerName: 'Green Fields Farm',
      items: [
        { name: 'Organic Tomatoes (1kg)', quantity: 100, price: 75, farmer: 'Green Fields Farm' },
        { name: 'Fresh Wheat Flour (5kg)', quantity: 50, price: 170, farmer: 'Golden Grains' },
        { name: 'Basmati Rice (5kg)', quantity: 30, price: 420, farmer: 'Golden Grains' },
      ],
      subtotal: 28600,
      deliveryFee: 0,
      tax: 5148,
      discount: 2860,
      total: 30888,
      status: 'order_confirmed',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-28T09:00:00', note: 'Bulk order placed' },
        { status: 'order_confirmed', timestamp: '2024-12-28T09:15:00', note: 'Order confirmed - wholesale pricing applied' },
      ],
      assignedPartnerId: null,
      assignedPartnerName: null,
      pickupAddress: 'Green Fields Farm, Village Kavitha, Taluka Dholka, Ahmedabad, Gujarat',
      deliveryAddress: 'Warehouse 12, Industrial Estate, Sanand, Ahmedabad, Gujarat',
      pickupCoordinates: { lat: 22.7196, lng: 72.2639 },
      deliveryCoordinates: { lat: 22.9931, lng: 72.3712 },
      estimatedPickup: null,
      actualPickup: null,
      estimatedDelivery: null,
      actualDelivery: null,
      distance: 15.2,
      deliveryCharge: 0,
      paymentStatus: 'paid',
      paymentMethod: 'bank_transfer',
      notes: 'Bulk order - wholesale pricing applied',
      isMultiFarmer: true,
      createdAt: '2024-12-28T09:00:00',
      updatedAt: '2024-12-28T09:15:00',
    },
    {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: 'ORD-2024-001237',
      orderIds: ['ORD-2024-001237'],
      customerId: 10,
      customerName: 'Neha Gupta',
      customerPhone: '+91 98765 43219',
      customerEmail: 'neha.gupta@email.com',
      farmerId: 4,
      farmerName: 'Divine Dairy',
      items: [
        { name: 'A2 Gir Cow Milk (1L)', quantity: 10, price: 95, farmer: 'Divine Dairy' },
        { name: 'Desi Ghee (500ml)', quantity: 2, price: 350, farmer: 'Divine Dairy' },
      ],
      subtotal: 1650,
      deliveryFee: 40,
      tax: 297,
      total: 1987,
      status: 'assigned',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-28T11:30:00', note: 'Order placed by customer' },
        { status: 'order_confirmed', timestamp: '2024-12-28T11:35:00', note: 'Order confirmed by farmer' },
        { status: 'assigned', timestamp: '2024-12-28T12:00:00', note: 'Assigned to Amit Patel', partnerId: 'DP-003' },
      ],
      assignedPartnerId: 'DP-003',
      assignedPartnerName: 'Amit Patel',
      pickupAddress: 'Divine Dairy, Village Adalaj, Gandhinagar, Gujarat',
      deliveryAddress: 'House No. 12, Sector 7, Gandhinagar, Gujarat',
      pickupCoordinates: { lat: 23.1667, lng: 72.5833 },
      deliveryCoordinates: { lat: 23.2156, lng: 72.6369 },
      estimatedPickup: '2024-12-28T13:00:00',
      actualPickup: null,
      estimatedDelivery: '2024-12-28T17:00:00',
      actualDelivery: null,
      distance: 8.7,
      deliveryCharge: 40,
      paymentStatus: 'pending',
      paymentMethod: 'cod',
      notes: 'COD order - payment on delivery',
      isMultiFarmer: false,
      createdAt: '2024-12-28T11:30:00',
      updatedAt: '2024-12-28T12:00:00',
    },
    {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: 'ORD-2024-001238',
      orderIds: ['ORD-2024-001238'],
      customerId: 7,
      customerName: 'Deepak Singh',
      customerPhone: '+91 98765 43216',
      customerEmail: 'deepak.singh@email.com',
      farmerId: 5,
      farmerName: 'Spice Garden',
      items: [
        { name: 'Organic Turmeric Powder (100g)', quantity: 1, price: 120, farmer: 'Spice Garden' },
      ],
      subtotal: 120,
      deliveryFee: 50,
      tax: 21.6,
      total: 191.6,
      status: 'cancelled',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-20T16:45:00', note: 'Order placed by customer' },
        { status: 'order_confirmed', timestamp: '2024-12-20T16:50:00', note: 'Order confirmed by farmer' },
        { status: 'cancelled', timestamp: '2024-12-21T10:00:00', note: 'Customer changed mind', cancelledBy: 'customer' },
      ],
      assignedPartnerId: null,
      assignedPartnerName: null,
      pickupAddress: 'Spice Garden, Village Vasna, Ahmedabad, Gujarat',
      deliveryAddress: 'Plot 56, Shyamal Cross Road, Satellite, Ahmedabad, Gujarat',
      pickupCoordinates: { lat: 22.9938, lng: 72.5467 },
      deliveryCoordinates: { lat: 23.0225, lng: 72.5714 },
      estimatedPickup: null,
      actualPickup: null,
      estimatedDelivery: null,
      actualDelivery: null,
      distance: 12.4,
      deliveryCharge: 50,
      paymentStatus: 'refunded',
      paymentMethod: 'upi',
      notes: '',
      isMultiFarmer: false,
      createdAt: '2024-12-20T16:45:00',
      updatedAt: '2024-12-21T10:00:00',
    },
    {
      id: generateShipmentId(),
      trackingNumber: null,
      orderId: 'ORD-2024-001239',
      orderIds: ['ORD-2024-001239'],
      customerId: 6,
      customerName: 'Kavya Reddy',
      customerPhone: '+91 98765 43225',
      customerEmail: 'kavya.reddy@email.com',
      farmerId: 6,
      farmerName: "Nature's Basket",
      items: [
        { name: 'Fresh Spinach (500g)', quantity: 5, price: 45, farmer: "Nature's Basket" },
        { name: 'Organic Tomatoes (1kg)', quantity: 3, price: 80, farmer: 'Green Fields Farm' },
      ],
      subtotal: 465,
      deliveryFee: 50,
      tax: 83.7,
      discount: 50,
      total: 548.7,
      status: 'order_placed',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-28T15:20:00', note: 'Order placed by customer' },
      ],
      assignedPartnerId: null,
      assignedPartnerName: null,
      pickupAddress: "Nature's Basket, Village Bopal, Ahmedabad, Gujarat",
      deliveryAddress: 'Villa 12, Palm Springs, Bopal, Ahmedabad, Gujarat',
      pickupCoordinates: { lat: 23.0225, lng: 72.5714 },
      deliveryCoordinates: { lat: 23.0225, lng: 72.5714 },
      estimatedPickup: null,
      actualPickup: null,
      estimatedDelivery: null,
      actualDelivery: null,
      distance: 5.2,
      deliveryCharge: 50,
      paymentStatus: 'pending',
      paymentMethod: 'wallet',
      notes: 'Wallet payment pending verification',
      isMultiFarmer: true,
      createdAt: '2024-12-28T15:20:00',
      updatedAt: '2024-12-28T15:20:00',
    },
    {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: 'ORD-2024-001240',
      orderIds: ['ORD-2024-001240'],
      customerId: 12,
      customerName: 'Rahul Mehta',
      customerPhone: '+91 98765 43221',
      customerEmail: 'rahul.mehta@email.com',
      farmerId: 3,
      farmerName: 'Tropical Orchards',
      items: [
        { name: 'Alphonso Mangoes (1kg)', quantity: 20, price: 300, farmer: 'Tropical Orchards' },
        { name: 'Basmati Rice (5kg)', quantity: 15, price: 420, farmer: 'Golden Grains' },
      ],
      subtotal: 12300,
      deliveryFee: 0,
      tax: 2214,
      discount: 1230,
      total: 13284,
      status: 'delivered',
      statusHistory: [
        { status: 'order_placed', timestamp: '2024-12-24T10:00:00', note: 'Order placed by wholesale customer' },
        { status: 'order_confirmed', timestamp: '2024-12-24T10:10:00', note: 'Order confirmed' },
        { status: 'assigned', timestamp: '2024-12-24T14:00:00', note: 'Assigned to Mohammed Ali', partnerId: 'DP-005' },
        { status: 'picked_up', timestamp: '2024-12-25T08:00:00', note: 'Picked up from farm' },
        { status: 'in_transit', timestamp: '2024-12-25T08:30:00', note: 'En route to customer' },
        { status: 'out_for_delivery', timestamp: '2024-12-26T14:00:00', note: 'Out for delivery' },
        { status: 'delivered', timestamp: '2024-12-26T16:30:00', note: 'Delivered to warehouse', deliveredBy: 'DP-005', proofOfDelivery: 'photo' },
      ],
      assignedPartnerId: 'DP-005',
      assignedPartnerName: 'Mohammed Ali',
      pickupAddress: 'Tropical Orchards, Village Vaso, Taluka Kheda, Gujarat',
      deliveryAddress: 'Office 401, Business Hub, SG Highway, Ahmedabad, Gujarat',
      pickupCoordinates: { lat: 22.7558, lng: 72.6857 },
      deliveryCoordinates: { lat: 23.0597, lng: 72.5079 },
      estimatedPickup: '2024-12-25T07:00:00',
      actualPickup: '2024-12-25T08:00:00',
      estimatedDelivery: '2024-12-26T18:00:00',
      actualDelivery: '2024-12-26T16:30:00',
      distance: 42.3,
      deliveryCharge: 0,
      paymentStatus: 'paid',
      paymentMethod: 'bank_transfer',
      notes: 'Regular wholesale customer',
      isMultiFarmer: true,
      createdAt: '2024-12-24T10:00:00',
      updatedAt: '2024-12-26T16:30:00',
    },
  ];

  return demoShipments;
};

export const LogisticsProvider = ({ children }) => {
  const processedOrderIds = useRef(new Set());
  const [shipments, setShipments] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.SHIPMENTS, null);
    const records = Array.isArray(stored) ? stored : createInitialShipments();
    const initial = records.map(normalizeShipmentRecord);
    setStorageItem(STORAGE_KEYS.SHIPMENTS, initial);
    return initial;
  });

  const [deliveryPartners, setDeliveryPartners] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.DELIVERY_PARTNERS, null);
    const partners = (Array.isArray(stored) ? stored : demoDeliveryPartners).map(normalizePartnerRecord);
    setStorageItem(STORAGE_KEYS.DELIVERY_PARTNERS, partners);
    return partners;
  });

  const [notifications, setNotifications] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.NOTIFICATIONS, []);
    return Array.isArray(stored) ? stored.map((notification) => ({
      ...notification,
      title: notification.title || 'Logistics update',
      message: notification.message || '',
      recipientRoles: Array.isArray(notification.recipientRoles) ? notification.recipientRoles : ['admin'],
      recipientIds: Array.isArray(notification.recipientIds) ? notification.recipientIds : [],
      read: Boolean(notification.read),
      archived: Boolean(notification.archived),
      flagged: Boolean(notification.flagged || notification.starred),
      starred: Boolean(notification.starred || notification.flagged),
      createdAt: notification.createdAt || new Date().toISOString(),
    })) : [];
  });

  const [deliveryCharges, setDeliveryCharges] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.DELIVERY_CHARGES, null);
    if (stored) return stored;
    setStorageItem(STORAGE_KEYS.DELIVERY_CHARGES, DEFAULT_DELIVERY_CHARGES);
    return DEFAULT_DELIVERY_CHARGES;
  });

  const [routePlans, setRoutePlans] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.ROUTE_PLANS, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    shipments.forEach((shipment) => {
      shipment.orderIds.forEach((orderId) => processedOrderIds.current.add(orderId));
    });
  }, [shipments]);

  // Persist shipments to localStorage
  useEffect(() => {
    setStorageItem(STORAGE_KEYS.SHIPMENTS, shipments);
  }, [shipments]);

  // Persist delivery partners to localStorage
  useEffect(() => {
    setStorageItem(STORAGE_KEYS.DELIVERY_PARTNERS, deliveryPartners);
  }, [deliveryPartners]);

  // Persist notifications to localStorage
  useEffect(() => {
    setStorageItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);

  // Persist delivery charges to localStorage
  useEffect(() => {
    setStorageItem(STORAGE_KEYS.DELIVERY_CHARGES, deliveryCharges);
  }, [deliveryCharges]);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.ROUTE_PLANS, routePlans);
  }, [routePlans]);

  // Update delivery charges
  const updateDeliveryCharges = useCallback((newCharges) => {
    setDeliveryCharges(prev => ({ ...prev, ...newCharges }));
  }, []);

  // Get valid next statuses for a shipment
  const getValidNextStatuses = useCallback((currentStatus) => {
    return VALID_TRANSITIONS[normalizeShipmentStatus(currentStatus)] || [];
  }, []);

  // Check if status transition is valid
  const isValidTransition = useCallback((fromStatus, toStatus) => {
    const validNext = VALID_TRANSITIONS[normalizeShipmentStatus(fromStatus)] || [];
    return validNext.includes(normalizeShipmentStatus(toStatus));
  }, []);

  const addNotification = useCallback((notification) => {
    const newNotification = {
      id: `NOTIF-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      ...notification,
      read: false,
      archived: false,
      flagged: false,
      recipientRoles: notification.recipientRoles || ['admin'],
      recipientIds: notification.recipientIds || [],
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotification, ...prev]);
    return newNotification;
  }, []);

  const syncOrderProgress = useCallback((shipment, shipmentStatus) => {
    const orders = getStorageItem('kisansetu_orders', []);
    if (!Array.isArray(orders)) return;
    const orderIds = new Set((shipment.orderIds || [shipment.orderId]).filter(Boolean).map(String));
    let changed = false;
    const updatedOrders = orders.map((order) => {
      if (!orderIds.has(String(order.id))) return order;
      changed = true;
      return {
        ...order,
        status: getOrderStatusForShipment(shipmentStatus),
        shipmentId: shipment.id,
        trackingNumber: shipment.trackingNumber,
        shipmentStatus,
        estimatedDelivery: shipment.estimatedDeliveryDate || shipment.estimatedDelivery || order.estimatedDelivery,
        deliveryPartner: shipment.assignedPartnerName || order.deliveryPartner,
        updatedAt: new Date().toISOString(),
      };
    });
    if (!changed) return;
    setStorageItem('kisansetu_orders', updatedOrders);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('kisansetu:orders-updated'));
    }
  }, []);

  // Update shipment status with history
  const updateShipmentStatus = useCallback((shipmentId, newStatus, note = '', metadata = {}) => {
    const shipment = shipments.find(s => s.id === shipmentId);
    const normalizedStatus = normalizeShipmentStatus(newStatus);
    if (!shipment || !isValidTransition(shipment.status, normalizedStatus)) return false;
    if (normalizedStatus === 'assigned' && !shipment.assignedPartnerId && !metadata.partnerId) return false;

    const now = new Date().toISOString();
    const updatedShipment = normalizeShipmentRecord({
      ...shipment,
      ...metadata,
      status: normalizedStatus,
      statusHistory: [
        ...(Array.isArray(shipment.statusHistory) ? shipment.statusHistory : []),
        {
          status: normalizedStatus,
          timestamp: now,
          note: note || `Status changed to ${DELIVERY_STATUSES.find(s => s.value === normalizedStatus)?.label || normalizedStatus}`,
          ...metadata,
        },
      ],
      assignedPartnerId: metadata.partnerId || shipment.assignedPartnerId,
      assignedPartnerName: metadata.partnerName || shipment.assignedPartnerName,
      actualPickup: normalizedStatus === 'picked_up' ? now : shipment.actualPickup,
      actualDelivery: normalizedStatus === 'delivered' ? now : shipment.actualDelivery,
      deliveredBy: normalizedStatus === 'delivered' ? (metadata.partnerId || shipment.assignedPartnerId) : shipment.deliveredBy,
      proofOfDelivery: normalizedStatus === 'delivered'
        ? (metadata.proofOfDelivery || shipment.proofOfDelivery || { signature: 'Recorded in demo' })
        : shipment.proofOfDelivery,
      updatedAt: now,
    });

    setShipments((prev) => prev.map((item) => item.id === shipmentId ? updatedShipment : item));
    if (TERMINAL_SHIPMENT_STATUSES.includes(normalizedStatus) && shipment.assignedPartnerId) {
      setDeliveryPartners((prev) => prev.map((partner) => {
        if (partner.id !== shipment.assignedPartnerId) return partner;
        const successfulDeliveries = partner.successfulDeliveries + (normalizedStatus === 'delivered' ? 1 : 0);
        const cancelledDeliveries = partner.cancelledDeliveries + (normalizedStatus === 'cancelled' ? 1 : 0);
        const failedDeliveries = partner.failedDeliveries + (['failed', 'returned'].includes(normalizedStatus) ? 1 : 0);
        return {
          ...partner,
          currentLoad: Math.max(0, partner.currentLoad - 1),
          status: partner.status === 'on_delivery' ? 'active' : partner.status,
          isActive: partner.status !== 'inactive',
          successfulDeliveries,
          cancelledDeliveries,
          failedDeliveries,
          totalDeliveries: partner.totalDeliveries + 1,
        };
      }));
    }
    syncOrderProgress(updatedShipment, normalizedStatus);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kisansetu:shipment-updated', {
        detail: { previousShipment: shipment, shipment: updatedShipment },
      }));
    }
    addNotification({
      type: normalizedStatus === 'delivered' ? 'delivery_completed' : 'status_change',
      title: 'Shipment Status Updated',
      message: `Shipment ${shipment.trackingNumber || shipment.id} status changed to ${DELIVERY_STATUSES.find(s => s.value === normalizedStatus)?.label || normalizedStatus}`,
      entityType: 'shipment',
      entityId: shipmentId,
      priority: normalizedStatus === 'failed' ? 'high' : 'normal',
      recipientRoles: ['admin', 'customer', 'farmer'],
      recipientIds: [shipment.customerId, ...(shipment.farmerIds || [])].filter(Boolean).map(String),
      metadata: { shipmentId, newStatus: normalizedStatus, oldStatus: shipment.status },
    });
    return true;
  }, [shipments, isValidTransition, syncOrderProgress, addNotification]);

  // Assign delivery partner to shipment
  const assignPartner = useCallback((shipmentId, partnerId, dispatchDetails = {}) => {
    const shipment = shipments.find((item) => item.id === shipmentId);
    const partner = deliveryPartners.find((item) => item.id === partnerId);
    if (!shipment || !partner || !partner.isActive || partner.currentLoad >= partner.capacity) return false;
    if (!['order_placed', 'order_confirmed'].includes(shipment.status)) return false;
    if (partner.isVerified === false) return false;
    const destination = normalizeLogisticsAddress(dispatchDetails.deliveryAddress || shipment.deliveryAddress);
    const area = `${destination.city} ${destination.state}`.toLowerCase();
    if (partner.coverageAreas.length && !partner.coverageAreas.some((coverage) => area.includes(String(coverage).toLowerCase()))) {
      return false;
    }

    const now = new Date().toISOString();
    const confirmedHistory = shipment.status === 'order_placed'
      ? [{ status: 'order_confirmed', timestamp: now, note: 'Order confirmed for dispatch' }]
      : [];
    const assignedHistory = {
      status: 'assigned',
      timestamp: now,
      note: `Assigned to ${partner.name}`,
      partnerId: partner.id,
      partnerName: partner.name,
    };
    const updatedShipment = normalizeShipmentRecord({
      ...shipment,
      ...dispatchDetails,
      status: 'assigned',
      statusHistory: [...shipment.statusHistory, ...confirmedHistory, assignedHistory],
      assignedPartnerId: partner.id,
      assignedPartnerName: partner.name,
      partnerId: partner.id,
      partnerName: partner.name,
      carrier: partner.name,
      shippingDate: dispatchDetails.dispatchDate || shipment.shippingDate || now,
      deliveryCharge: Number(dispatchDetails.shippingCost ?? dispatchDetails.deliveryCharge ?? shipment.deliveryCharge) || 0,
      shippingCost: Number(dispatchDetails.shippingCost ?? dispatchDetails.deliveryCharge ?? shipment.shippingCost) || 0,
      updatedAt: now,
    });
    setShipments((prev) => prev.map((item) => item.id === shipmentId ? updatedShipment : item));
    setDeliveryPartners((prev) => prev.map((item) => item.id === partnerId
      ? { ...item, currentLoad: item.currentLoad + 1, status: 'on_delivery' }
      : item));
    syncOrderProgress(updatedShipment, 'assigned');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kisansetu:shipment-updated', {
        detail: { previousShipment: shipment, shipment: updatedShipment },
      }));
    }
    addNotification({
      type: 'shipment_assigned',
      title: 'Delivery Partner Assigned',
      message: `${partner.name} assigned to shipment ${shipment.trackingNumber}`,
      entityType: 'shipment',
      entityId: shipmentId,
      priority: 'normal',
      recipientRoles: ['admin', 'customer', 'farmer'],
      recipientIds: [shipment.customerId, ...(shipment.farmerIds || [])].filter(Boolean).map(String),
      metadata: { shipmentId, partnerId: partner.id },
    });
    return true;
  }, [shipments, deliveryPartners, syncOrderProgress, addNotification]);

  // Create new shipment from order
  const createShipmentFromOrder = useCallback((order) => {
    const orderId = order?.id === undefined || order?.id === null ? '' : String(order.id);
    const orderStatus = String(order?.status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (!orderId || orderStatus === 'cancelled' || processedOrderIds.current.has(orderId)) return null;
    const orderItems = Array.isArray(order.items) ? order.items : [];
    if (!orderItems.length) return null;

    const now = new Date().toISOString();
    const normalizedItems = orderItems.map((item) => ({
      ...item,
      name: item.name || item.title || 'Marketplace item',
      quantity: Number(item.quantity) || 0,
      price: Number(item.price ?? item.unitPrice) || 0,
      farmerId: item.farmerId ?? item.ownerId ?? item.farmer?.id ?? null,
      farmerName: item.farmerName || item.farmer?.name || item.farmer || '',
    }));
    const farmerIds = [...new Set(normalizedItems.map((item) => item.farmerId).filter(Boolean).map(String))];
    const farmerNames = [...new Set(normalizedItems.map((item) => item.farmerName).filter(Boolean))];
    const pickupAddress = normalizeLogisticsAddress(
      order.pickupAddress || normalizedItems.find((item) => item.pickupAddress || item.farmAddress)?.pickupAddress
        || normalizedItems.find((item) => item.farmAddress)?.farmAddress,
      'Farm pickup location pending',
    );
    const deliveryAddress = normalizeLogisticsAddress(order.address || order.shippingAddress, 'Delivery address pending');
    const distance = Number(order.distance || order.distanceKm)
      || estimateRouteDistanceKm(pickupAddress, deliveryAddress)
      || 35;
    const deliveryCharge = Number(order.deliveryFee ?? order.deliveryCharge ?? order.delivery) || 0;
    const subtotal = Number(order.subtotal) || normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const estimatedDeliveryDate = new Date(Date.now() + Math.max(1, Math.ceil(distance / 200)) * 24 * 60 * 60 * 1000).toISOString();
    const newShipment = normalizeShipmentRecord({
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId,
      orderIds: [orderId],
      customerId: order.customerId ?? order.userId ?? null,
      customerName: order.customerName || order.customer || 'Customer',
      customerPhone: order.customerPhone || order.phone || '',
      customerEmail: order.customerEmail || '',
      farmerId: farmerIds[0] || null,
      farmerIds,
      farmerName: farmerNames.join(', ') || 'Farmer details pending',
      farmerNames,
      items: normalizedItems,
      subtotal,
      deliveryFee: deliveryCharge,
      deliveryCharge,
      shippingCost: deliveryCharge,
      tax: Number(order.tax) || 0,
      discount: Number(order.discount) || 0,
      total: Number(order.total) || subtotal + deliveryCharge,
      status: 'order_placed',
      statusHistory: [{ status: 'order_placed', timestamp: now, note: 'Order received in the demo logistics queue' }],
      pickupAddress,
      deliveryAddress,
      distance,
      weight: normalizedItems.reduce((sum, item) => sum + (Number(item.weight) || item.quantity), 0),
      estimatedDeliveryDate,
      paymentStatus: order.paymentStatus || 'pending',
      paymentMethod: order.paymentMethod || 'unknown',
      notes: order.notes || '',
      isMultiFarmer: farmerIds.length > 1 || farmerNames.length > 1,
      isDemo: Boolean(order.isDemo),
      createdAt: now,
      updatedAt: now,
    });

    processedOrderIds.current.add(orderId);
    setShipments((prev) => {
      if (prev.some((shipment) => shipment.orderIds.includes(orderId))) return prev;
      return [newShipment, ...prev];
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kisansetu:shipment-updated', {
        detail: { previousShipment: null, shipment: newShipment },
      }));
    }
    addNotification({
      type: 'new_shipment',
      title: 'New Shipment Created',
      message: `Shipment ${newShipment.trackingNumber} created for order ${orderId}`,
      entityType: 'shipment',
      entityId: newShipment.id,
      priority: 'normal',
      recipientRoles: ['admin'],
      metadata: { shipmentId: newShipment.id, orderId },
    });
    return newShipment;
  }, [addNotification]);

  const syncShipmentStatusFromOrder = useCallback((order) => {
    const orderId = String(order?.id || '');
    const shipment = shipments.find((record) => record.orderIds.includes(orderId));
    if (!shipment) return false;
    const orderStatus = String(order.status || '').toLowerCase();
    if (order.shipmentStatus
      && String(getOrderStatusForShipment(normalizeShipmentStatus(order.shipmentStatus))).toLowerCase() === orderStatus) {
      return false;
    }
    const targetStatus = orderStatus === 'delivered'
      ? 'delivered'
      : orderStatus === 'shipped' || orderStatus === 'in_transit'
        ? 'in_transit'
        : orderStatus === 'cancelled'
          ? 'cancelled'
          : null;
    if (!targetStatus || shipment.status === targetStatus) return false;

    const now = new Date().toISOString();
    let statusPath = [];
    if (targetStatus === 'cancelled') {
      if (!isValidTransition(shipment.status, targetStatus)) return false;
      statusPath = [targetStatus];
    } else {
      const progression = ['order_placed', 'order_confirmed', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'];
      const currentIndex = progression.indexOf(shipment.status);
      const targetIndex = progression.indexOf(targetStatus);
      if (currentIndex < 0 || targetIndex <= currentIndex) return false;
      statusPath = progression.slice(currentIndex + 1, targetIndex + 1);
    }

    let updatedShipment = { ...shipment };
    statusPath.forEach((status) => {
      updatedShipment = normalizeShipmentRecord({
        ...updatedShipment,
        status,
        statusHistory: [
          ...updatedShipment.statusHistory,
          {
            status,
            timestamp: now,
            note: `Status synchronized from marketplace order ${orderId}`,
          },
        ],
        actualPickup: status === 'picked_up' ? (updatedShipment.actualPickup || now) : updatedShipment.actualPickup,
        actualDelivery: status === 'delivered' ? now : updatedShipment.actualDelivery,
        proofOfDelivery: status === 'delivered'
          ? (updatedShipment.proofOfDelivery || { signature: 'Recorded in demo' })
          : updatedShipment.proofOfDelivery,
        updatedAt: now,
      });
    });

    setShipments((prev) => prev.map((record) => record.id === shipment.id ? updatedShipment : record));
    if (targetStatus === 'delivered' && shipment.assignedPartnerId) {
      setDeliveryPartners((prev) => prev.map((partner) => partner.id === shipment.assignedPartnerId
        ? {
          ...partner,
          currentLoad: Math.max(0, partner.currentLoad - 1),
          status: partner.status === 'on_delivery' ? 'active' : partner.status,
          successfulDeliveries: partner.successfulDeliveries + 1,
          totalDeliveries: partner.totalDeliveries + 1,
        }
        : partner));
    }
    addNotification({
      type: targetStatus === 'delivered' ? 'delivery_completed' : 'status_change',
      title: 'Shipment Updated from Marketplace Order',
      message: `Order ${orderId} is now ${targetStatus.replace(/_/g, ' ')}.`,
      entityType: 'shipment',
      entityId: shipment.id,
      priority: 'normal',
      recipientRoles: ['admin', 'customer', 'farmer'],
      recipientIds: [shipment.customerId, ...(shipment.farmerIds || [])].filter(Boolean).map(String),
      metadata: { shipmentId: shipment.id, orderId, newStatus: targetStatus },
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kisansetu:shipment-updated', {
        detail: { previousShipment: shipment, shipment: updatedShipment },
      }));
    }
    return true;
  }, [shipments, isValidTransition, addNotification]);

  useEffect(() => {
    const syncOrders = () => {
      const orders = getStorageItem('kisansetu_orders', []);
      if (Array.isArray(orders)) {
        orders.forEach((order) => {
          if (!syncShipmentStatusFromOrder(order)) createShipmentFromOrder(order);
        });
      }
    };
    const handleStorage = (event) => {
      if (event.key === 'kisansetu_orders') syncOrders();
    };
    syncOrders();
    if (typeof window === 'undefined') return undefined;
    window.addEventListener('kisansetu:orders-updated', syncOrders);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('kisansetu:orders-updated', syncOrders);
      window.removeEventListener('storage', handleStorage);
    };
  }, [createShipmentFromOrder, syncShipmentStatusFromOrder]);

  // Mark notification as read
  const markNotificationRead = useCallback((notificationId) => {
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, read: true, readAt: new Date().toISOString() } : n
    ));
  }, []);

  const markNotificationUnread = useCallback((notificationId) => {
    setNotifications((prev) => prev.map((notification) =>
      notification.id === notificationId ? { ...notification, read: false, readAt: null } : notification));
  }, []);

  // Mark all notifications as read
  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true, readAt: new Date().toISOString() })));
  }, []);

  // Archive notification
  const archiveNotification = useCallback((notificationId) => {
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, archived: true, archivedAt: new Date().toISOString() } : n
    ));
  }, []);

  const unarchiveNotification = useCallback((notificationId) => {
    setNotifications((prev) => prev.map((notification) =>
      notification.id === notificationId ? { ...notification, archived: false, archivedAt: null } : notification));
  }, []);

  // Flag notification
  const flagNotification = useCallback((notificationId) => {
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, flagged: !n.flagged, starred: !n.starred } : n
    ));
  }, []);

  // Get notifications for a user
  const getUserNotifications = useCallback((userId, userRole) => {
    return notifications.filter(n =>
      !n.archived && (
        (!userRole && !userId) ||
        (n.recipientRoles || []).includes(userRole) ||
        (n.recipientIds || []).map(String).includes(String(userId)) ||
        (n.recipientRoles || []).includes('all')
      )
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notifications]);

  // Get unread count for user
  const getUnreadCount = useCallback((userId, userRole) => {
    return getUserNotifications(userId, userRole).filter(n => !n.read).length;
  }, [getUserNotifications]);

  const deleteNotification = useCallback((notificationId) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== notificationId));
  }, []);

  const filterNotifications = useCallback((filters = {}) => {
    const userNotifications = getUserNotifications(filters.userId, filters.userRole);
    return userNotifications.filter((notification) => {
      if (filters.unreadOnly && notification.read) return false;
      if (filters.type && notification.type !== filters.type) return false;
      if (filters.entityType && notification.entityType !== filters.entityType) return false;
      return true;
    });
  }, [getUserNotifications]);

  // Add delivery partner
  const addDeliveryPartner = useCallback((partnerData) => {
    const newPartner = normalizePartnerRecord({
      id: partnerData.id || `DP-${Date.now().toString(36).toUpperCase()}`,
      ...partnerData,
      isActive: partnerData.isActive !== false && partnerData.status !== 'inactive',
      status: partnerData.isActive === false || partnerData.status === 'inactive' ? 'inactive' : 'active',
      rating: 0,
      totalDeliveries: 0,
      successfulDeliveries: 0,
      cancelledDeliveries: 0,
      failedDeliveries: 0,
      avgDeliveryTime: 0,
      earnings: { today: 0, thisWeek: 0, thisMonth: 0, total: 0 },
      documents: {
        aadhaar: 'pending',
        license: 'pending',
        vehicleRC: 'pending',
        insurance: 'pending',
        policeVerification: 'pending',
      },
      joinedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      currentLocation: { lat: 23.0225, lng: 72.5714 },
      capacity: partnerData.capacity || 5,
      currentLoad: 0,
    });
    setDeliveryPartners(prev => [newPartner, ...prev]);
    return newPartner;
  }, []);

  // Update delivery partner
  const updateDeliveryPartner = useCallback((partnerId, updates) => {
    setDeliveryPartners((prev) => prev.map((partner) => {
      if (partner.id !== partnerId) return partner;
      const merged = { ...partner, ...updates, updatedAt: new Date().toISOString() };
      if (updates.isActive !== undefined) merged.status = updates.isActive ? 'active' : 'inactive';
      if (updates.status !== undefined) merged.isActive = updates.status !== 'inactive';
      if (updates.serviceAreas && !updates.coverageAreas) merged.coverageAreas = updates.serviceAreas;
      return normalizePartnerRecord(merged);
    }));
  }, []);

  // Delete delivery partner
  const deleteDeliveryPartner = useCallback((partnerId) => {
    const assignedToActiveShipment = shipments.some((shipment) =>
      shipment.assignedPartnerId === partnerId && !TERMINAL_SHIPMENT_STATUSES.includes(shipment.status));
    if (assignedToActiveShipment) return false;
    setDeliveryPartners((prev) => prev.filter((partner) => partner.id !== partnerId));
    return true;
  }, [shipments]);

  const togglePartnerStatus = useCallback((partnerId) => {
    const partner = deliveryPartners.find((item) => item.id === partnerId);
    if (!partner) return false;
    if (partner.isActive && partner.currentLoad > 0) return false;
    updateDeliveryPartner(partnerId, { isActive: !partner.isActive });
    return true;
  }, [deliveryPartners, updateDeliveryPartner]);

  const getPartnerByIdFromState = useCallback((partnerId) => (
    deliveryPartners.find((partner) => partner.id === partnerId)
  ), [deliveryPartners]);

  // Get available partners for assignment
  const getAvailablePartnersForShipment = useCallback((shipment) => {
    const destination = normalizeLogisticsAddress(shipment.deliveryAddress || shipment.deliveryLocation);
    const area = `${destination.city} ${destination.state}`.toLowerCase();
    return deliveryPartners.filter((partner) => {
      if (!partner.isActive || partner.currentLoad >= partner.capacity || partner.isVerified === false) return false;
      if (!partner.coverageAreas.length) return true;
      return partner.coverageAreas.some((coverage) => area.includes(String(coverage).toLowerCase()));
    });
  }, [deliveryPartners]);

  // Calculate delivery charge
  const calculateDeliveryCharge = useCallback((distance, weight = 0, isExpress = false, isColdChain = false, isBulk = false) => {
    const deliveryType = isExpress ? 'express' : isColdChain ? 'cold_chain' : isBulk ? 'bulk' : 'standard';
    const estimate = calculateShippingEstimate({
      distanceKm: Number(distance),
      weightKg: Math.max(Number(weight) || 0, 0.1),
      deliveryType,
      deliveryCharges,
    });
    return estimate.valid ? estimate.total : 0;
  }, [deliveryCharges]);

  // Get shipment by ID
  const getShipmentById = useCallback((id) => {
    return shipments.find((shipment) => shipment.id === String(id));
  }, [shipments]);

  // Get shipment by tracking number
  const getShipmentByTracking = useCallback((trackingNumber) => {
    return shipments.find((shipment) => shipment.trackingNumber === trackingNumber);
  }, [shipments]);

  // Get shipments by customer
  const getShipmentsByCustomer = useCallback((customerId) => {
    return shipments.filter((shipment) => String(shipment.customerId) === String(customerId));
  }, [shipments]);

  // Get shipments by farmer
  const getShipmentsByFarmer = useCallback((farmerId) => {
    return shipments.filter((shipment) => (shipment.farmerIds || [shipment.farmerId])
      .some((id) => String(id) === String(farmerId)));
  }, [shipments]);

  // Get shipments by partner
  const getShipmentsByPartner = useCallback((partnerId) => {
    return shipments.filter(s => String(s.assignedPartnerId) === String(partnerId));
  }, [shipments]);

  // Get shipments by status
  const getShipmentsByStatus = useCallback((status) => {
    return shipments.filter((shipment) => shipment.status === normalizeShipmentStatus(status));
  }, [shipments]);

  // Analytics calculations
  const getAnalytics = useCallback(() => {
    const total = shipments.length;
    const delivered = shipments.filter(s => s.status === 'delivered').length;
    const inTransit = shipments.filter(s => ACTIVE_SHIPMENT_STATUSES.includes(s.status)).length;
    const pending = shipments.filter(s => ['order_placed', 'order_confirmed'].includes(s.status)).length;
    const cancelled = shipments.filter(s => s.status === 'cancelled').length;
    const failed = shipments.filter(s => s.status === 'failed').length;
    const returned = shipments.filter(s => s.status === 'returned').length;
    const delayed = shipments.filter((shipment) =>
      ACTIVE_SHIPMENT_STATUSES.includes(shipment.status)
      && shipment.estimatedDeliveryDate
      && new Date(shipment.estimatedDeliveryDate).getTime() < Date.now()).length;

    const totalDeliveryCharges = shipments.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0);
    const totalRevenue = totalDeliveryCharges;
    const orderRevenue = shipments
      .filter(s => s.paymentStatus === 'paid')
      .reduce((sum, s) => sum + (Number(s.total) || 0), 0);

    // Average delivery time for delivered shipments
    const deliveredShipments = shipments.filter(s => s.status === 'delivered' && s.actualPickup && s.actualDelivery);
    const avgDeliveryTime = deliveredShipments.length > 0
      ? deliveredShipments.reduce((sum, s) => {
          const pickup = new Date(s.actualPickup).getTime();
          const delivery = new Date(s.actualDelivery).getTime();
          return sum + Math.max(0, delivery - pickup) / (1000 * 60 * 60);
        }, 0) / deliveredShipments.length
      : 0;

    // On-time delivery rate
    const onTimeDeliveries = deliveredShipments.filter(s =>
      s.estimatedDelivery && new Date(s.actualDelivery) <= new Date(s.estimatedDelivery)
    ).length;
    const onTimeRate = deliveredShipments.length > 0
      ? (onTimeDeliveries / deliveredShipments.length) * 100
      : 0;

    // Status distribution
    const statusDistribution = DELIVERY_STATUSES.map(s => ({
      status: s.value,
      label: s.label,
      count: shipments.filter(sh => sh.status === s.value).length,
    })).filter(s => s.count > 0);

    // Partner performance
    const partnerPerformance = deliveryPartners
      .filter(p => p.totalDeliveries > 0 || shipments.some((shipment) => shipment.assignedPartnerId === p.id))
      .map(p => ({
        id: p.id,
        name: p.name,
        totalDeliveries: p.totalDeliveries,
        successfulDeliveries: p.successfulDeliveries,
        successRate: p.totalDeliveries ? (p.successfulDeliveries / p.totalDeliveries) * 100 : 0,
        avgDeliveryTime: p.avgDeliveryTime,
        rating: Number(p.rating) || 0,
        earnings: Number(p.earnings?.total) || 0,
      }))
      .sort((a, b) => b.successRate - a.successRate);

    // Daily shipments for chart (last 30 days)
    const dailyShipments = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const count = shipments.filter(s => String(s.createdAt).startsWith(dateStr)).length;
      const deliveredCount = shipments.filter(s =>
        s.actualDelivery && String(s.actualDelivery).startsWith(dateStr)
      ).length;
      dailyShipments.push({ date: dateStr, created: count, delivered: deliveredCount });
    }

    // Monthly revenue
    const monthlyRevenue = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const revenue = shipments
        .filter(s => String(s.createdAt).startsWith(monthStr))
        .reduce((sum, s) => sum + (Number(s.deliveryCharge) || 0), 0);
      monthlyRevenue.push({ month: monthStr, revenue });
    }

    return {
      total,
      delivered,
      inTransit,
      pending,
      cancelled,
      failed,
      returned,
      delayed,
      totalRevenue,
      orderRevenue,
      totalDeliveryCharges,
      avgDeliveryTime: Math.round(avgDeliveryTime * 10) / 10,
      deliverySuccessRate: total > 0 ? Math.round((delivered / total) * 1000) / 10 : 0,
      onTimeRate: Math.round(onTimeRate * 10) / 10,
      statusDistribution,
      partnerPerformance,
      dailyShipments,
      monthlyRevenue,
    };
  }, [shipments, deliveryPartners]);

  const getRangeShipments = useCallback((range, dateField = 'createdAt') => {
    if (range === 'custom') return shipments;
    const days = range === '24h' ? 1 : Number.parseInt(range, 10) || 7;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return shipments.filter((shipment) => {
      const timestamp = new Date(shipment[dateField] || shipment.createdAt).getTime();
      return Number.isFinite(timestamp) && timestamp >= cutoff;
    });
  }, [shipments]);

  const getDeliveryAnalytics = useCallback((range = '7d') => {
    const records = getRangeShipments(range);
    const completed = records.filter((shipment) => shipment.status === 'delivered');
    const durations = completed
      .filter((shipment) => shipment.actualPickup && shipment.actualDelivery)
      .map((shipment) => Math.max(0,
        new Date(shipment.actualDelivery).getTime() - new Date(shipment.actualPickup).getTime()) / 3600000);
    const deliveredOnTime = completed.filter((shipment) =>
      shipment.estimatedDeliveryDate && shipment.actualDelivery
      && new Date(shipment.actualDelivery) <= new Date(shipment.estimatedDeliveryDate)).length;
    return {
      totalShipments: records.length,
      delivered: completed.length,
      inTransit: records.filter((shipment) => ACTIVE_SHIPMENT_STATUSES.includes(shipment.status)).length,
      pending: records.filter((shipment) => ['order_placed', 'order_confirmed'].includes(shipment.status)).length,
      cancelled: records.filter((shipment) => shipment.status === 'cancelled').length,
      delayed: records.filter((shipment) =>
        ACTIVE_SHIPMENT_STATUSES.includes(shipment.status)
        && shipment.estimatedDeliveryDate
        && new Date(shipment.estimatedDeliveryDate).getTime() < Date.now()).length,
      averageDeliveryTime: durations.length
        ? Math.round(durations.reduce((sum, hours) => sum + hours, 0) / durations.length * 10) / 10
        : 0,
      onTimeRate: completed.length ? Math.round(deliveredOnTime / completed.length * 100) : 0,
      shippingRevenue: records.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0),
    };
  }, [getRangeShipments]);

  const getStatusDistribution = useCallback((range = '7d') => {
    const records = getRangeShipments(range);
    return DELIVERY_STATUSES.map((status) => ({
      status: status.value,
      label: status.label,
      count: records.filter((shipment) => shipment.status === status.value).length,
    })).filter((entry) => entry.count > 0);
  }, [getRangeShipments]);

  const getShipmentTrends = useCallback((range = '7d') => {
    const days = range === '24h' ? 1 : range === 'custom' ? 30 : Number.parseInt(range, 10) || 7;
    const records = getRangeShipments(range);
    const daily = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const dateKey = date.toISOString().slice(0, 10);
      const created = records.filter((shipment) => String(shipment.createdAt).slice(0, 10) === dateKey);
      const completed = records.filter((shipment) => String(shipment.actualDelivery || '').slice(0, 10) === dateKey);
      const durations = completed.filter((shipment) => shipment.actualPickup).map((shipment) =>
        Math.max(0, new Date(shipment.actualDelivery).getTime() - new Date(shipment.actualPickup).getTime()) / 3600000);
      daily.push({
        date: dateKey,
        shipments: created.length,
        created: created.length,
        delivered: completed.length,
        cancelled: created.filter((shipment) => shipment.status === 'cancelled').length,
        revenue: created.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0),
        avgDeliveryTime: durations.length
          ? Math.round(durations.reduce((sum, hours) => sum + hours, 0) / durations.length * 10) / 10
          : 0,
        onTimeRate: completed.length
          ? Math.round(completed.filter((shipment) =>
            shipment.estimatedDeliveryDate && new Date(shipment.actualDelivery) <= new Date(shipment.estimatedDeliveryDate)).length / completed.length * 100)
          : 0,
      });
    }

    const weekly = [];
    for (let offset = 7; offset >= 0; offset -= 1) {
      const start = new Date();
      start.setDate(start.getDate() - offset * 7 - 6);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const inWeek = records.filter((shipment) => {
        const createdAt = new Date(shipment.createdAt).getTime();
        return createdAt >= start.getTime() && createdAt < end.getTime();
      });
      weekly.push({
        week: `Week ${8 - offset}`,
        shipments: inWeek.length,
        delivered: inWeek.filter((shipment) => shipment.status === 'delivered').length,
        revenue: inWeek.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0),
      });
    }
    return { daily, weekly };
  }, [getRangeShipments]);

  const getPartnerPerformance = useCallback((range = '7d') => {
    const records = getRangeShipments(range);
    return deliveryPartners.map((partner) => {
      const assigned = records.filter((shipment) => shipment.assignedPartnerId === partner.id);
      const completed = assigned.filter((shipment) => shipment.status === 'delivered');
      const cancelled = assigned.filter((shipment) => shipment.status === 'cancelled');
      const durations = completed.filter((shipment) => shipment.actualPickup && shipment.actualDelivery).map((shipment) =>
        Math.max(0, new Date(shipment.actualDelivery).getTime() - new Date(shipment.actualPickup).getTime()) / 3600000);
      return {
        id: partner.id,
        name: partner.name || 'Demo partner',
        totalShipments: assigned.length,
        completedShipments: completed.length,
        cancelledShipments: cancelled.length,
        successRate: assigned.length ? Math.round(completed.length / assigned.length * 100) : 0,
        onTimeRate: completed.length
          ? Math.round(completed.filter((shipment) =>
            shipment.estimatedDeliveryDate && new Date(shipment.actualDelivery) <= new Date(shipment.estimatedDeliveryDate)).length / completed.length * 100)
          : 0,
        avgRating: Number(partner.rating) || 0,
        averageTimeHours: durations.length ? durations.reduce((sum, hours) => sum + hours, 0) / durations.length : 0,
        totalEarnings: assigned.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0),
      };
    }).filter((partner) => partner.totalShipments > 0 || partner.avgRating > 0);
  }, [deliveryPartners, getRangeShipments]);

  const getDeliveryChargeAnalytics = useCallback((range = '7d') => {
    const records = getRangeShipments(range);
    const distanceGroups = [
      { range: '0-25 km', min: 0, max: 25 },
      { range: '26-50 km', min: 25, max: 50 },
      { range: '51-100 km', min: 50, max: 100 },
      { range: '100+ km', min: 100, max: Infinity },
    ];
    const weightGroups = [
      { range: '0-5 kg', min: 0, max: 5 },
      { range: '6-20 kg', min: 5, max: 20 },
      { range: '20+ kg', min: 20, max: Infinity },
    ];
    const summarize = (group, field) => {
      const matches = records.filter((shipment) => {
        const value = Number(shipment[field]) || 0;
        return value >= group.min && value < group.max;
      });
      const totalRevenue = matches.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0);
      return {
        range: group.range,
        count: matches.length,
        avgCharge: matches.length ? totalRevenue / matches.length : 0,
        totalRevenue,
      };
    };
    const serviceTypes = [...new Set(records.map((shipment) => shipment.serviceType || 'standard'))];
    const byServiceType = serviceTypes.map((type) => {
      const matches = records.filter((shipment) => (shipment.serviceType || 'standard') === type);
      return {
        type,
        count: matches.length,
        totalRevenue: matches.reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0),
      };
    });
    const monthlyTrend = [];
    for (let offset = 11; offset >= 0; offset -= 1) {
      const month = new Date();
      month.setMonth(month.getMonth() - offset);
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
      monthlyTrend.push({
        month: month.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        revenue: records.filter((shipment) => String(shipment.createdAt).startsWith(key))
          .reduce((sum, shipment) => sum + (Number(shipment.deliveryCharge) || 0), 0),
      });
    }
    return {
      byDistance: distanceGroups.map((group) => summarize(group, 'distance')),
      byWeight: weightGroups.map((group) => summarize(group, 'weight')),
      byServiceType,
      monthlyTrend,
    };
  }, [getRangeShipments]);

  const createRoutePlan = useCallback((routeData) => {
    const pickupInput = routeData.pickupAddress || routeData.pickupLocation;
    const destinationInput = routeData.destinationAddress || routeData.destination;
    const hasLocation = (value) => typeof value === 'string'
      ? Boolean(value.trim())
      : Boolean(value && typeof value === 'object'
        && Object.values(value).some((part) => typeof part === 'string' && part.trim()));
    if (!hasLocation(pickupInput) || !hasLocation(destinationInput)) return null;
    const pickupAddress = normalizeLogisticsAddress(pickupInput, '');
    const destinationAddress = normalizeLogisticsAddress(destinationInput, '');
    const distance = Number(routeData.distance) || estimateRouteDistanceKm(pickupAddress, destinationAddress);
    if (!Number.isFinite(distance) || distance <= 0) return null;
    const now = new Date().toISOString();
    const estimatedTravelTimeHours = Number(routeData.estimatedTravelTimeHours);
    const estimatedTransportCost = Number(routeData.estimatedTransportCost);
    const route = {
      id: `ROUTE-${Date.now().toString(36).toUpperCase()}`,
      name: routeData.name || `${pickupAddress.city || pickupAddress.label} to ${destinationAddress.city || destinationAddress.label}`,
      pickupAddress,
      destinationAddress,
      stops: Array.isArray(routeData.stops) ? routeData.stops.filter(Boolean) : [],
      stopSequence: Array.isArray(routeData.stopSequence) ? routeData.stopSequence : [],
      shipmentIds: Array.isArray(routeData.shipmentIds) ? [...new Set(routeData.shipmentIds)] : [],
      distance,
      estimatedTravelTimeHours: Number.isFinite(estimatedTravelTimeHours) && estimatedTravelTimeHours > 0
        ? Math.round(estimatedTravelTimeHours * 10) / 10
        : Math.max(1, Math.ceil(distance / 35)),
      vehicleType: routeData.vehicleType || null,
      vehicleCapacityKg: Number(routeData.vehicleCapacityKg) || 0,
      cargoWeightKg: Number(routeData.cargoWeightKg) || 0,
      estimatedTransportCost: Number.isFinite(estimatedTransportCost) && estimatedTransportCost >= 0
        ? estimatedTransportCost
        : null,
      costBreakdown: routeData.costBreakdown || null,
      routeAlgorithm: routeData.routeAlgorithm || null,
      estimatedDispatchDate: routeData.estimatedDispatchDate || now,
      shipmentId: routeData.shipmentId || null,
      status: 'planned',
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    };
    setRoutePlans((prev) => [route, ...prev]);
    return route;
  }, []);

  const updateRoutePlan = useCallback((routeId, updates) => {
    setRoutePlans((prev) => prev.map((route) => route.id === routeId
      ? { ...route, ...updates, updatedAt: new Date().toISOString() }
      : route));
  }, []);

  const deleteRoutePlan = useCallback((routeId) => {
    setRoutePlans((prev) => prev.filter((route) => route.id !== routeId));
  }, []);

  const estimateShipping = useCallback((options) => calculateShippingEstimate({
    ...options,
    deliveryCharges,
  }), [deliveryCharges]);

  const createPartner = useCallback((partnerData) => addDeliveryPartner({
    ...partnerData,
    coverageAreas: partnerData.coverageAreas || partnerData.serviceAreas || [],
  }), [addDeliveryPartner]);

  // Get delivery statuses config
  const getDeliveryStatuses = useCallback(() => DELIVERY_STATUSES, []);

  const getValidTransitions = useCallback(() => VALID_TRANSITIONS, []);

  const value = useMemo(() => ({
    shipments,
    deliveryPartners,
    partners: deliveryPartners,
    notifications,
    loading,
    setLoading,
    deliveryCharges,
    updateDeliveryCharges,
    DELIVERY_STATUSES,
    VALID_TRANSITIONS,
    getValidNextStatuses,
    isValidTransition,
    updateShipmentStatus,
    assignPartner,
    assignPartnerToShipment: assignPartner,
    createShipmentFromOrder,
    dispatchShipment: assignPartner,
    addNotification,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
    archiveNotification,
    unarchiveNotification,
    deleteNotification,
    flagNotification,
    getUserNotifications,
    filterNotifications,
    getUnreadCount,
    addDeliveryPartner,
    createPartner,
    updateDeliveryPartner,
    updatePartner: updateDeliveryPartner,
    deleteDeliveryPartner,
    deletePartner: deleteDeliveryPartner,
    togglePartnerStatus,
    getPartnerById: getPartnerByIdFromState,
    getAvailablePartnersForShipment,
    calculateDeliveryCharge,
    estimateShipping,
    routePlans,
    createRoutePlan,
    updateRoutePlan,
    deleteRoutePlan,
    getShipmentById,
    getShipmentByTracking,
    getShipmentsByCustomer,
    getShipmentsByFarmer,
    getShipmentsByPartner,
    getShipmentsByStatus,
    getAnalytics,
    getDeliveryAnalytics,
    getPartnerPerformance,
    getShipmentTrends,
    getStatusDistribution,
    getDeliveryChargeAnalytics,
    getDeliveryStatuses,
    getValidTransitions,
    getAllCoverageAreas,
    getAllSpecializations,
    getAllVehicleTypes,
  }), [
    shipments,
    deliveryPartners,
    routePlans,
    notifications,
    loading,
    deliveryCharges,
    updateDeliveryCharges,
    getValidNextStatuses,
    isValidTransition,
    updateShipmentStatus,
    assignPartner,
    createShipmentFromOrder,
    addNotification,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
    archiveNotification,
    unarchiveNotification,
    deleteNotification,
    flagNotification,
    getUserNotifications,
    filterNotifications,
    getUnreadCount,
    addDeliveryPartner,
    createPartner,
    updateDeliveryPartner,
    deleteDeliveryPartner,
    togglePartnerStatus,
    getPartnerByIdFromState,
    getAvailablePartnersForShipment,
    calculateDeliveryCharge,
    estimateShipping,
    createRoutePlan,
    updateRoutePlan,
    deleteRoutePlan,
    getShipmentById,
    getShipmentByTracking,
    getShipmentsByCustomer,
    getShipmentsByFarmer,
    getShipmentsByPartner,
    getShipmentsByStatus,
    getAnalytics,
    getDeliveryAnalytics,
    getPartnerPerformance,
    getShipmentTrends,
    getStatusDistribution,
    getDeliveryChargeAnalytics,
    getDeliveryStatuses,
    getValidTransitions,
  ]);

  return (
    <LogisticsContext.Provider value={value}>
      {children}
    </LogisticsContext.Provider>
  );
};

export const useLogistics = () => {
  const context = useContext(LogisticsContext);
  if (!context) {
    throw new Error('useLogistics must be used within a LogisticsProvider');
  }
  return context;
};

export default LogisticsContext;