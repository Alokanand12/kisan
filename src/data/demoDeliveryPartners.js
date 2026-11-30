/**
 * Demo Delivery Partners Data for KisanSetu Logistics System
 * Simulated delivery partner database with profiles, ratings, and coverage areas
 */

export const demoDeliveryPartners = [
  {
    id: 'DP-001',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@quickship.in',
    phone: '+91 98765 43210',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
    vehicleType: 'bike',
    vehicleNumber: 'GJ01AB1234',
    licenseNumber: 'DL-0420240012345',
    rating: 4.8,
    totalDeliveries: 1247,
    successfulDeliveries: 1212,
    cancelledDeliveries: 12,
    failedDeliveries: 23,
    avgDeliveryTime: 32, // minutes
    coverageAreas: ['Ahmedabad', 'Gandhinagar', 'Sanand', 'Bavla'],
    status: 'active',
    isVerified: true,
    joinedAt: '2023-01-15T10:00:00',
    lastActiveAt: new Date().toISOString(),
    currentLocation: { lat: 23.0225, lng: 72.5714 }, // Ahmedabad
    earnings: {
      today: 1240,
      thisWeek: 8750,
      thisMonth: 34200,
      total: 456780,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'verified',
    },
    languages: ['Hindi', 'Gujarati', 'English'],
    workingHours: { start: '08:00', end: '20:00' },
    specializations: ['perishables', 'express', 'bulk'],
  },
  {
    id: 'DP-002',
    name: 'Priya Sharma',
    email: 'priya.sharma@swiftlogistics.in',
    phone: '+91 98765 43211',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
    vehicleType: 'van',
    vehicleNumber: 'GJ01CD5678',
    licenseNumber: 'DL-0420240023456',
    rating: 4.9,
    totalDeliveries: 892,
    successfulDeliveries: 875,
    cancelledDeliveries: 8,
    failedDeliveries: 9,
    avgDeliveryTime: 45,
    coverageAreas: ['Ahmedabad', 'Vadodara', 'Anand', 'Nadiad'],
    status: 'active',
    isVerified: true,
    joinedAt: '2023-03-22T10:00:00',
    lastActiveAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    currentLocation: { lat: 22.3072, lng: 73.1812 }, // Vadodara
    earnings: {
      today: 2100,
      thisWeek: 12450,
      thisMonth: 48700,
      total: 678900,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'verified',
    },
    languages: ['Hindi', 'Gujarati', 'English', 'Marathi'],
    workingHours: { start: '09:00', end: '21:00' },
    specializations: ['cold_chain', 'bulk', 'fragile', 'express'],
  },
  {
    id: 'DP-003',
    name: 'Amit Patel',
    email: 'amit.patel@speedex.in',
    phone: '+91 98765 43212',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amit',
    vehicleType: 'bike',
    vehicleNumber: 'GJ01EF9012',
    licenseNumber: 'DL-0420240034567',
    rating: 4.6,
    totalDeliveries: 2156,
    successfulDeliveries: 2089,
    cancelledDeliveries: 34,
    failedDeliveries: 33,
    avgDeliveryTime: 28,
    coverageAreas: ['Ahmedabad', 'Surat', 'Navsari', 'Vapi'],
    status: 'active',
    isVerified: true,
    joinedAt: '2022-11-08T10:00:00',
    lastActiveAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    currentLocation: { lat: 21.1702, lng: 72.8311 }, // Surat
    earnings: {
      today: 980,
      thisWeek: 7200,
      thisMonth: 28900,
      total: 543210,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'pending',
    },
    languages: ['Gujarati', 'Hindi'],
    workingHours: { start: '07:00', end: '19:00' },
    specializations: ['express', 'documents', 'small_packages'],
  },
  {
    id: 'DP-004',
    name: 'Sunita Devi',
    email: 'sunita.devi@greencourier.in',
    phone: '+91 98765 43213',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sunita',
    vehicleType: 'auto',
    vehicleNumber: 'GJ01GH3456',
    licenseNumber: 'DL-0420240045678',
    rating: 4.7,
    totalDeliveries: 1534,
    successfulDeliveries: 1498,
    cancelledDeliveries: 18,
    failedDeliveries: 18,
    avgDeliveryTime: 38,
    coverageAreas: ['Ahmedabad', 'Mehsana', 'Patan', 'Sidhpur'],
    status: 'active',
    isVerified: true,
    joinedAt: '2023-06-14T10:00:00',
    lastActiveAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    currentLocation: { lat: 23.5880, lng: 72.3693 }, // Mehsana
    earnings: {
      today: 1560,
      thisWeek: 10200,
      thisMonth: 41200,
      total: 389450,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'verified',
    },
    languages: ['Gujarati', 'Hindi'],
    workingHours: { start: '08:00', end: '20:00' },
    specializations: ['perishables', 'bulk', 'agricultural'],
  },
  {
    id: 'DP-005',
    name: 'Mohammed Ali',
    email: 'mohammed.ali@rapidroute.in',
    phone: '+91 98765 43214',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mohammed',
    vehicleType: 'truck',
    vehicleNumber: 'GJ01IJ7890',
    licenseNumber: 'DL-0420240056789',
    rating: 4.5,
    totalDeliveries: 423,
    successfulDeliveries: 405,
    cancelledDeliveries: 8,
    failedDeliveries: 10,
    avgDeliveryTime: 120,
    coverageAreas: ['Ahmedabad', 'Rajkot', 'Jamnagar', 'Morbi', 'Bhavnagar'],
    status: 'active',
    isVerified: true,
    joinedAt: '2023-09-01T10:00:00',
    lastActiveAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    currentLocation: { lat: 22.3039, lng: 70.8022 }, // Rajkot
    earnings: {
      today: 3200,
      thisWeek: 18500,
      thisMonth: 72400,
      total: 234560,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'verified',
    },
    languages: ['Hindi', 'Gujarati', 'Urdu'],
    workingHours: { start: '06:00', end: '22:00' },
    specializations: ['bulk', 'heavy_machinery', 'wholesale', 'cold_chain'],
  },
  {
    id: 'DP-006',
    name: 'Kavya Reddy',
    email: 'kavya.reddy@fasttrack.in',
    phone: '+91 98765 43215',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kavya',
    vehicleType: 'bike',
    vehicleNumber: 'GJ01KL1357',
    licenseNumber: 'DL-0420240067890',
    rating: 4.8,
    totalDeliveries: 987,
    successfulDeliveries: 962,
    cancelledDeliveries: 12,
    failedDeliveries: 13,
    avgDeliveryTime: 25,
    coverageAreas: ['Ahmedabad', 'Gandhinagar'],
    status: 'active',
    isVerified: true,
    joinedAt: '2024-01-20T10:00:00',
    lastActiveAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    currentLocation: { lat: 23.2156, lng: 72.6369 }, // Gandhinagar
    earnings: {
      today: 890,
      thisWeek: 6100,
      thisMonth: 24800,
      total: 123450,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'verified',
    },
    languages: ['Telugu', 'Hindi', 'English'],
    workingHours: { start: '09:00', end: '21:00' },
    specializations: ['express', 'documents', 'pharmacy', 'perishables'],
  },
  {
    id: 'DP-007',
    name: 'Ramesh Chandra',
    email: 'ramesh.chandra@reliable.in',
    phone: '+91 98765 43216',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ramesh',
    vehicleType: 'van',
    vehicleNumber: 'GJ01MN2468',
    licenseNumber: 'DL-0420240078901',
    rating: 4.4,
    totalDeliveries: 1876,
    successfulDeliveries: 1798,
    cancelledDeliveries: 45,
    failedDeliveries: 33,
    avgDeliveryTime: 52,
    coverageAreas: ['Ahmedabad', 'Anand', 'Kheda', 'Dakor'],
    status: 'on_break',
    isVerified: true,
    joinedAt: '2022-08-10T10:00:00',
    lastActiveAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    currentLocation: { lat: 22.5645, lng: 72.9289 }, // Anand
    earnings: {
      today: 0,
      thisWeek: 4200,
      thisMonth: 31200,
      total: 789010,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'expired',
      policeVerification: 'verified',
    },
    languages: ['Gujarati', 'Hindi'],
    workingHours: { start: '08:00', end: '20:00' },
    specializations: ['bulk', 'agricultural', 'wholesale'],
  },
  {
    id: 'DP-008',
    name: 'Lakshmi Narayanan',
    email: 'lakshmi.n@expressway.in',
    phone: '+91 98765 43217',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lakshmi',
    vehicleType: 'bike',
    vehicleNumber: 'GJ01OP3579',
    licenseNumber: 'DL-0420240089012',
    rating: 4.9,
    totalDeliveries: 654,
    successfulDeliveries: 642,
    cancelledDeliveries: 4,
    failedDeliveries: 8,
    avgDeliveryTime: 22,
    coverageAreas: ['Ahmedabad', 'Bopal', 'Shela', 'Shilaj'],
    status: 'active',
    isVerified: true,
    joinedAt: '2024-03-15T10:00:00',
    lastActiveAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    currentLocation: { lat: 23.0225, lng: 72.5714 }, // Ahmedabad
    earnings: {
      today: 720,
      thisWeek: 5100,
      thisMonth: 19800,
      total: 87650,
    },
    documents: {
      aadhaar: 'verified',
      license: 'verified',
      vehicleRC: 'verified',
      insurance: 'verified',
      policeVerification: 'verified',
    },
    languages: ['Tamil', 'Hindi', 'English'],
    workingHours: { start: '10:00', end: '22:00' },
    specializations: ['express', 'perishables', 'documents', 'pharmacy'],
  },
];

/**
 * Get available delivery partners for assignment
 * Filters by status, coverage area, and specialization
 */
export const getAvailablePartners = (filters = {}) => {
  let partners = [...demoDeliveryPartners];

  if (filters.status) {
    partners = partners.filter(p => p.status === filters.status);
  }
  if (filters.coverageArea) {
    partners = partners.filter(p => p.coverageAreas.includes(filters.coverageArea));
  }
  if (filters.specialization) {
    partners = partners.filter(p => p.specializations.includes(filters.specialization));
  }
  if (filters.vehicleType) {
    partners = partners.filter(p => p.vehicleType === filters.vehicleType);
  }
  if (filters.minRating) {
    partners = partners.filter(p => p.rating >= filters.minRating);
  }
  if (filters.isVerified !== undefined) {
    partners = partners.filter(p => p.isVerified === filters.isVerified);
  }

  // Sort by rating (descending) then by successful deliveries (descending)
  return partners.sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.successfulDeliveries - a.successfulDeliveries;
  });
};

/**
 * Get partner by ID
 */
export const getPartnerById = (id) => {
  return demoDeliveryPartners.find(p => p.id === id);
};

/**
 * Get all coverage areas
 */
export const getAllCoverageAreas = () => {
  const areas = new Set();
  demoDeliveryPartners.forEach(p => {
    p.coverageAreas.forEach(area => areas.add(area));
  });
  return Array.from(areas).sort();
};

/**
 * Get all specializations
 */
export const getAllSpecializations = () => {
  const specs = new Set();
  demoDeliveryPartners.forEach(p => {
    p.specializations.forEach(s => specs.add(s));
  });
  return Array.from(specs).sort();
};

/**
 * Get all vehicle types
 */
export const getAllVehicleTypes = () => {
  const types = new Set();
  demoDeliveryPartners.forEach(p => types.add(p.vehicleType));
  return Array.from(types).sort();
};