/**
 * Utility for location matching and user location management
 */

import { getStorageItem, setStorageItem, removeStorageItem } from './storage.js';

const LOCATION_STORAGE_KEY = 'kisansetu_user_location';

// Indian states and their districts/cities for demo purposes
export const INDIAN_LOCATIONS = {
  states: [
    'Maharashtra', 'Punjab', 'Gujarat', 'Uttar Pradesh', 'Haryana',
    'Tamil Nadu', 'Telangana', 'Kerala', 'West Bengal', 'Madhya Pradesh',
    'Karnataka', 'Rajasthan', 'Uttarakhand', 'Himachal Pradesh', 'Bihar',
    'Andhra Pradesh', 'Odisha', 'Chhattisgarh', 'Jharkhand', 'Assam',
    'Delhi', 'Puducherry', 'Jammu and Kashmir', 'Chandigarh'
  ],
  districtsByState: {
    'Maharashtra': ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur'],
    'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Mohali', 'Firozpur'],
    'Gujarat': ['Anand', 'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Surat'],
    'Uttar Pradesh': ['Meerut', 'Kanpur', 'Lucknow', 'Varanasi', 'Allahabad', 'Agra'],
    'Haryana': ['Karnal', 'Gurgaon', 'Hisar', 'Rohtak', 'Panchkula', 'Faridabad'],
    'Tamil Nadu': ['Coimbatore', 'Chennai', 'Madurai', 'Trichy', 'Salem', 'Erode'],
    'Telangana': ['Warangal', 'Hyderabad', 'Karimnagar', 'Nizamabad', 'Sangareddy'],
    'Kerala': ['Wayanad', 'Kochi', 'Thiruvananthapuram', 'Kollam', 'Palakkad'],
    'West Bengal': ['Bardhaman', 'Kolkata', 'Siliguri', 'Durgapur', 'Asansol'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain'],
    'Karnataka': ['Mysuru', 'Bangalore', 'Mangalore', 'Belagavi', 'Hubli'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Nainital', 'Rishikesh', 'Pauri'],
    'Himachal Pradesh': ['Shimla', 'Manali', 'Kangra', 'Chamba'],
    'Bihar': ['Nalanda', 'Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur'],
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Kurnool'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Sambalpur', 'Rourkela'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Durg', 'Korba'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Bhilai', 'Dhanbad'],
    'Assam': ['Dispur', 'Jorhat', 'Silchar', 'Dibrugarh', 'Nagaon'],
    'Delhi': ['New Delhi'],
    'Puducherry': ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
    'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Sokhna', 'Pulwama'],
    'Chandigarh': ['Chandigarh']
  },
  pincodes: {
    'Pune': '411001',
    'Ludhiana': '141001',
    'Anand': '388001',
    'Meerut': '250001',
    'Karnal': '132001',
    'Coimbatore': '641001',
    'Warangal': '506001',
    'Wayanad': '673101',
    'Bardhaman': '714101',
    'Indore': '452001',
    'Amritsar': '143001',
    'Nalanda': '801101',
    'Nashik': '422001',
    'Dehradun': '248001',
    'Mysuru': '570001',
    'Jaipur': '302001',
    'Almora': '263601',
    'Belagavi': '590001',
    'Shimla': '171001',
    'Thanjavur': '613001'
  }
};

export function districtsByState(state) {
  return INDIAN_LOCATIONS.districtsByState[state] || [];
}

export function getPincodesByDistrict(district) {
  const pincode = INDIAN_LOCATIONS.pincodes[district];
  return pincode ? [pincode] : [];
}

export function getUserLocation() {
  return getStorageItem(LOCATION_STORAGE_KEY, null);
}

export function setUserLocation(location) {
  setStorageItem(LOCATION_STORAGE_KEY, location);
}

export function clearUserLocation() {
  removeStorageItem(LOCATION_STORAGE_KEY);
}

export function hasUserLocation() {
  return getUserLocation() !== null;
}

export function matchFarmerLocation(farmerLocation, userLocation) {
  if (!userLocation || !userLocation.state) return false;

  const userState = userLocation.state.toLowerCase();
  const farmerState = farmerLocation?.toLowerCase() || '';

  return farmerState.includes(userState);
}

export function matchFarmerVillage(farmerVillage, userLocation) {
  if (!userLocation) return false;

  const userDistrict = userLocation.district?.toLowerCase() || '';
  const farmerVillageLower = farmerVillage?.toLowerCase() || '';

  return farmerVillageLower.includes(userDistrict) || (userLocation.city && farmerVillageLower.includes(userLocation.city.toLowerCase()));
}

export function filterFarmersByLocation(farmers, userLocation) {
  if (!userLocation) return farmers;

  return farmers.filter(farmer => {
    return matchFarmerLocation(farmer.location, userLocation) ||
           matchFarmerVillage(farmer.village, userLocation) ||
           (userLocation.district && farmer.village === userLocation.district);
  });
}

export function getLocationDisplayString(location) {
  if (!location) return '';

  const parts = [];
  if (location.city) parts.push(location.city);
  if (location.district) parts.push(location.district);
  if (location.state) parts.push(location.state);

  return parts.join(', ');
}

export function parseLocationString(locationStr) {
  if (!locationStr) return null;

  const parts = locationStr.split(',').map(p => p.trim());

  if (parts.length >= 3) {
    return {
      city: parts[0],
      district: parts[1],
      state: parts[2]
    };
  } else if (parts.length === 2) {
    return {
      district: parts[0],
      state: parts[1]
    };
  } else if (parts.length === 1) {
    return {
      state: parts[0]
    };
  }

  return null;
}