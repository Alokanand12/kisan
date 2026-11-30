import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { demoDeliveryPartners, getAvailablePartners, getPartnerById, getAllCoverageAreas, getAllSpecializations, getAllVehicleTypes } from '../data/demoDeliveryPartners';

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
};

const LogisticsContext = createContext(null);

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
  const [shipments, setShipments] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.SHIPMENTS, null);
    if (stored) return stored;
    const initial = createInitialShipments();
    setStorageItem(STORAGE_KEYS.SHIPMENTS, initial);
    return initial;
  });

  const [deliveryPartners, setDeliveryPartners] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.DELIVERY_PARTNERS, null);
    if (stored) return stored;
    setStorageItem(STORAGE_KEYS.DELIVERY_PARTNERS, demoDeliveryPartners);
    return demoDeliveryPartners;
  });

  const [notifications, setNotifications] = useState(() => {
    return getStorageItem(STORAGE_KEYS.NOTIFICATIONS, []);
  });

  const [deliveryCharges, setDeliveryCharges] = useState(() => {
    const stored = getStorageItem(STORAGE_KEYS.DELIVERY_CHARGES, null);
    if (stored) return stored;
    setStorageItem(STORAGE_KEYS.DELIVERY_CHARGES, DEFAULT_DELIVERY_CHARGES);
    return DEFAULT_DELIVERY_CHARGES;
  });

  const [loading, setLoading] = useState(false);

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

  // Update delivery charges
  const updateDeliveryCharges = useCallback((newCharges) => {
    setDeliveryCharges(prev => ({ ...prev, ...newCharges }));
  }, []);

  // Get valid next statuses for a shipment
  const getValidNextStatuses = useCallback((currentStatus) => {
    return VALID_TRANSITIONS[currentStatus] || [];
  }, []);

  // Check if status transition is valid
  const isValidTransition = useCallback((fromStatus, toStatus) => {
    const validNext = VALID_TRANSITIONS[fromStatus] || [];
    return validNext.includes(toStatus);
  }, []);

  // Update shipment status with history
  const updateShipmentStatus = useCallback((shipmentId, newStatus, note = '', metadata = {}) => {
    setShipments(prev => prev.map(shipment => {
      if (shipment.id !== shipmentId) return shipment;

      if (!isValidTransition(shipment.status, newStatus)) {
        console.warn(`Invalid status transition from ${shipment.status} to ${newStatus}`);
        return shipment;
      }

      const now = new Date().toISOString();
      const statusEntry = {
        status: newStatus,
        timestamp: now,
        note: note || `Status changed to ${DELIVERY_STATUSES.find(s => s.value === newStatus)?.label || newStatus}`,
        ...metadata,
      };

      const updatedShipment = {
        ...shipment,
        status: newStatus,
        statusHistory: [...shipment.statusHistory, statusEntry],
        updatedAt: now,
      };

      // Update specific fields based on status
      if (newStatus === 'picked_up') {
        updatedShipment.actualPickup = now;
      } else if (newStatus === 'delivered') {
        updatedShipment.actualDelivery = now;
        updatedShipment.deliveredBy = metadata.partnerId || shipment.assignedPartnerId;
        updatedShipment.proofOfDelivery = metadata.proofOfDelivery || 'signature';
      } else if (newStatus === 'assigned') {
        updatedShipment.assignedPartnerId = metadata.partnerId;
        updatedShipment.assignedPartnerName = metadata.partnerName;
      }

      return updatedShipment;
    }));

    // Create notification for status change
    const shipment = shipments.find(s => s.id === shipmentId);
    if (shipment) {
      addNotification({
        type: 'status_change',
        title: 'Shipment Status Updated',
        message: `Shipment ${shipment.trackingNumber || shipment.id} status changed to ${DELIVERY_STATUSES.find(s => s.value === newStatus)?.label || newStatus}`,
        entityType: 'shipment',
        entityId: shipmentId,
        priority: 'normal',
        recipientRoles: ['admin', 'customer', 'farmer'],
        recipientIds: [shipment.customerId, shipment.farmerId].filter(Boolean),
        metadata: { shipmentId, newStatus, oldStatus: shipment.status },
      });
    }
  }, [shipments, isValidTransition]);

  // Assign delivery partner to shipment
  const assignPartner = useCallback((shipmentId, partnerId) => {
    const partner = getPartnerById(partnerId);
    if (!partner) return false;

    const shipment = shipments.find(s => s.id === shipmentId);
    if (!shipment) return false;

    if (shipment.status !== 'order_confirmed') {
      console.warn('Can only assign partner to confirmed orders');
      return false;
    }

    updateShipmentStatus(shipmentId, 'assigned', `Assigned to ${partner.name}`, {
      partnerId,
      partnerName: partner.name,
    });

    // Update partner stats
    setDeliveryPartners(prev => prev.map(p =>
      p.id === partnerId ? { ...p, totalDeliveries: p.totalDeliveries + 1 } : p
    ));

    return true;
  }, [shipments, updateShipmentStatus]);

  // Create new shipment from order
  const createShipmentFromOrder = useCallback((order) => {
    const isMultiFarmer = new Set(order.items.map(i => i.farmer)).size > 1;
    const primaryFarmer = order.items[0]?.farmer || 'Unknown Farmer';
    const farmerId = order.items[0]?.farmerId || 1;

    const newShipment = {
      id: generateShipmentId(),
      trackingNumber: generateTrackingNumber(),
      orderId: order.id,
      orderIds: [order.id],
      customerId: order.customerId,
      customerName: order.customer,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      farmerId,
      farmerName: primaryFarmer,
      items: order.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        farmer: item.farmer,
      })),
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      tax: order.tax,
      discount: order.discount || 0,
      total: order.total,
      status: 'order_placed',
      statusHistory: [
        { status: 'order_placed', timestamp: new Date().toISOString(), note: 'Order placed by customer' },
      ],
      assignedPartnerId: null,
      assignedPartnerName: null,
      pickupAddress: order.pickupAddress || 'Farm location to be determined',
      deliveryAddress: order.shippingAddress,
      pickupCoordinates: order.pickupCoordinates || { lat: 23.0225, lng: 72.5714 },
      deliveryCoordinates: order.deliveryCoordinates || { lat: 23.0225, lng: 72.5714 },
      estimatedPickup: null,
      actualPickup: null,
      estimatedDelivery: null,
      actualDelivery: null,
      distance: order.distance || 0,
      deliveryCharge: order.deliveryFee,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      notes: order.notes || '',
      isMultiFarmer,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setShipments(prev => [newShipment, ...prev]);

    // Create notification
    addNotification({
      type: 'new_shipment',
      title: 'New Shipment Created',
      message: `Shipment ${newShipment.trackingNumber} created for order ${order.id}`,
      entityType: 'shipment',
      entityId: newShipment.id,
      priority: 'normal',
      recipientRoles: ['admin'],
      recipientIds: [],
      metadata: { shipmentId: newShipment.id, orderId: order.id },
    });

    return newShipment;
  }, []);

  // Add notification
  const addNotification = useCallback((notification) => {
    const newNotification = {
      id: `NOTIF-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      ...notification,
      read: false,
      archived: false,
      flagged: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications(prev => [newNotification, ...prev]);
    return newNotification;
  }, []);

  // Mark notification as read
  const markNotificationRead = useCallback((notificationId) => {
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, read: true, readAt: new Date().toISOString() } : n
    ));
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

  // Flag notification
  const flagNotification = useCallback((notificationId) => {
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, flagged: !n.flagged } : n
    ));
  }, []);

  // Get notifications for a user
  const getUserNotifications = useCallback((userId, userRole) => {
    return notifications.filter(n =>
      !n.archived && (
        n.recipientRoles.includes(userRole) ||
        n.recipientIds.includes(userId) ||
        n.recipientRoles.includes('all')
      )
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notifications]);

  // Get unread count for user
  const getUnreadCount = useCallback((userId, userRole) => {
    return getUserNotifications(userId, userRole).filter(n => !n.read).length;
  }, [getUserNotifications]);

  // Add delivery partner
  const addDeliveryPartner = useCallback((partnerData) => {
    const newPartner = {
      id: `DP-${String(deliveryPartners.length + 1).padStart(3, '0')}`,
      ...partnerData,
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
    };
    setDeliveryPartners(prev => [newPartner, ...prev]);
    return newPartner;
  }, [deliveryPartners.length]);

  // Update delivery partner
  const updateDeliveryPartner = useCallback((partnerId, updates) => {
    setDeliveryPartners(prev => prev.map(p =>
      p.id === partnerId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    ));
  }, []);

  // Delete delivery partner
  const deleteDeliveryPartner = useCallback((partnerId) => {
    setDeliveryPartners(prev => prev.filter(p => p.id !== partnerId));
  }, []);

  // Get available partners for assignment
  const getAvailablePartnersForShipment = useCallback((shipment) => {
    return getAvailablePartners({
      coverageArea: shipment.deliveryAddress.split(',').pop()?.trim() || 'Ahmedabad',
      specialization: shipment.isMultiFarmer ? 'bulk' : 'perishables',
      status: 'active',
      isVerified: true,
    });
  }, []);

  // Calculate delivery charge
  const calculateDeliveryCharge = useCallback((distance, weight = 0, isExpress = false, isColdChain = false, isBulk = false) => {
    let baseCharge = 50; // Base delivery charge

    // Distance-based pricing
    if (distance <= 10) baseCharge = 30;
    else if (distance <= 25) baseCharge = 50;
    else if (distance <= 50) baseCharge = 80;
    else if (distance <= 100) baseCharge = 120;
    else baseCharge = 120 + Math.ceil((distance - 100) / 10) * 10;

    // Weight surcharge (per kg over 5kg)
    if (weight > 5) {
      baseCharge += Math.ceil((weight - 5) / 5) * 20;
    }

    // Express surcharge
    if (isExpress) baseCharge *= 1.5;

    // Cold chain surcharge
    if (isColdChain) baseCharge *= 1.3;

    // Bulk order discount
    if (isBulk) baseCharge *= 0.8;

    // Minimum charge
    return Math.max(Math.round(baseCharge), 30);
  }, []);

  // Get shipment by ID
  const getShipmentById = useCallback((id) => {
    return shipments.find(s => s.id === id);
  }, [shipments]);

  // Get shipment by tracking number
  const getShipmentByTracking = useCallback((trackingNumber) => {
    return shipments.find(s => s.trackingNumber === trackingNumber);
  }, [shipments]);

  // Get shipments by customer
  const getShipmentsByCustomer = useCallback((customerId) => {
    return shipments.filter(s => s.customerId === customerId);
  }, [shipments]);

  // Get shipments by farmer
  const getShipmentsByFarmer = useCallback((farmerId) => {
    return shipments.filter(s => s.farmerId === farmerId);
  }, [shipments]);

  // Get shipments by partner
  const getShipmentsByPartner = useCallback((partnerId) => {
    return shipments.filter(s => s.assignedPartnerId === partnerId);
  }, [shipments]);

  // Get shipments by status
  const getShipmentsByStatus = useCallback((status) => {
    return shipments.filter(s => s.status === status);
  }, [shipments]);

  // Analytics calculations
  const getAnalytics = useCallback(() => {
    const total = shipments.length;
    const delivered = shipments.filter(s => s.status === 'delivered').length;
    const inTransit = shipments.filter(s => ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'].includes(s.status)).length;
    const pending = shipments.filter(s => ['order_placed', 'order_confirmed'].includes(s.status)).length;
    const cancelled = shipments.filter(s => s.status === 'cancelled').length;
    const failed = shipments.filter(s => s.status === 'failed').length;
    const returned = shipments.filter(s => s.status === 'returned').length;

    const totalRevenue = shipments
      .filter(s => s.paymentStatus === 'paid')
      .reduce((sum, s) => sum + s.total, 0);

    const totalDeliveryCharges = shipments.reduce((sum, s) => sum + (s.deliveryCharge || 0), 0);

    // Average delivery time for delivered shipments
    const deliveredShipments = shipments.filter(s => s.status === 'delivered' && s.actualPickup && s.actualDelivery);
    const avgDeliveryTime = deliveredShipments.length > 0
      ? deliveredShipments.reduce((sum, s) => {
          const pickup = new Date(s.actualPickup).getTime();
          const delivery = new Date(s.actualDelivery).getTime();
          return sum + (delivery - pickup) / (1000 * 60); // minutes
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
      .filter(p => p.totalDeliveries > 0)
      .map(p => ({
        id: p.id,
        name: p.name,
        totalDeliveries: p.totalDeliveries,
        successfulDeliveries: p.successfulDeliveries,
        successRate: (p.successfulDeliveries / p.totalDeliveries) * 100,
        avgDeliveryTime: p.avgDeliveryTime,
        rating: p.rating,
        earnings: p.earnings.total,
      }))
      .sort((a, b) => b.successRate - a.successRate);

    // Daily shipments for chart (last 30 days)
    const dailyShipments = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const count = shipments.filter(s => s.createdAt.startsWith(dateStr)).length;
      const deliveredCount = shipments.filter(s =>
        s.actualDelivery && s.actualDelivery.startsWith(dateStr)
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
        .filter(s => s.paymentStatus === 'paid' && s.createdAt.startsWith(monthStr))
        .reduce((sum, s) => sum + s.total, 0);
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
      totalRevenue,
      totalDeliveryCharges,
      avgDeliveryTime: Math.round(avgDeliveryTime),
      onTimeRate: Math.round(onTimeRate * 10) / 10,
      statusDistribution,
      partnerPerformance,
      dailyShipments,
      monthlyRevenue,
    };
  }, [shipments, deliveryPartners]);

  // Get delivery statuses config
  const getDeliveryStatuses = useCallback(() => DELIVERY_STATUSES, []);

  const getValidTransitions = useCallback(() => VALID_TRANSITIONS, []);

  const value = useMemo(() => ({
    shipments,
    deliveryPartners,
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
    createShipmentFromOrder,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    archiveNotification,
    flagNotification,
    getUserNotifications,
    getUnreadCount,
    addDeliveryPartner,
    updateDeliveryPartner,
    deleteDeliveryPartner,
    getAvailablePartnersForShipment,
    calculateDeliveryCharge,
    getShipmentById,
    getShipmentByTracking,
    getShipmentsByCustomer,
    getShipmentsByFarmer,
    getShipmentsByPartner,
    getShipmentsByStatus,
    getAnalytics,
    getDeliveryStatuses,
    getValidTransitions,
    getAllCoverageAreas,
    getAllSpecializations,
    getAllVehicleTypes,
  }), [
    shipments,
    deliveryPartners,
    notifications,
    loading,
    getValidNextStatuses,
    isValidTransition,
    updateShipmentStatus,
    assignPartner,
    createShipmentFromOrder,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    archiveNotification,
    flagNotification,
    getUserNotifications,
    getUnreadCount,
    addDeliveryPartner,
    updateDeliveryPartner,
    deleteDeliveryPartner,
    getAvailablePartnersForShipment,
    calculateDeliveryCharge,
    getShipmentById,
    getShipmentByTracking,
    getShipmentsByCustomer,
    getShipmentsByFarmer,
    getShipmentsByPartner,
    getShipmentsByStatus,
    getAnalytics,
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