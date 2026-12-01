/**
 * Utility for location matching and user location management
 */

import { getStorageItem, setStorageItem, removeStorageItem } from './storage.js';

const LOCATION_STORAGE_KEY = 'kisansetu_user_location';

// Indian states and their districts/cities for demo purposes
export const INDIAN_LOCATIONS = {
  states: [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry',
  ],
  districtsByState: {
    'Andhra Pradesh': ['Vijayawada', 'Visakhapatnam', 'Guntur', 'Tirupati', 'Kurnool'],
    'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Tawang', 'Pasighat'],
    'Assam': ['Guwahati', 'Dibrugarh', 'Silchar', 'Jorhat', 'Tezpur'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga'],
    'Chhattisgarh': ['Raipur', 'Bilaspur', 'Durg', 'Bhilai', 'Jagdalpur'],
    'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Anand'],
    'Haryana': ['Gurugram', 'Faridabad', 'Karnal', 'Hisar', 'Rohtak'],
    'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Manali', 'Mandi', 'Solan'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro'],
    'Karnataka': ['Bengaluru', 'Bangalore', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Wayanad'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Thane'],
    'Manipur': ['Imphal', 'Churachandpur', 'Thoubal'],
    'Meghalaya': ['Shillong', 'Tura', 'Jowai'],
    'Mizoram': ['Aizawl', 'Lunglei', 'Champhai'],
    'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Sambalpur', 'Berhampur'],
    'Punjab': ['Amritsar', 'Ludhiana', 'Jalandhar', 'Patiala', 'Mohali', 'Firozpur'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer'],
    'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Erode'],
    'Telangana': ['Hyderabad', 'Warangal', 'Karimnagar', 'Nizamabad', 'Khammam'],
    'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Prayagraj'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Rishikesh', 'Nainital', 'Haldwani'],
    'West Bengal': ['Kolkata', 'Siliguri', 'Durgapur', 'Asansol', 'Bardhaman'],
    'Andaman and Nicobar Islands': ['Port Blair', 'Diglipur', 'Car Nicobar'],
    'Chandigarh': ['Chandigarh'],
    'Dadra and Nagar Haveli and Daman and Diu': ['Silvassa', 'Daman', 'Diu'],
    'Delhi': ['New Delhi', 'Delhi'],
    'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag'],
    'Ladakh': ['Leh', 'Kargil'],
    'Lakshadweep': ['Kavaratti', 'Agatti', 'Minicoy'],
    'Puducherry': ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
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

const VILLAGE_SUGGESTIONS_BY_STATE = {
  'Andhra Pradesh': ['Undavalli', 'Penumaka', 'Kondapalli'],
  'Arunachal Pradesh': ['Ziro', 'Dirang', 'Mechuka'],
  Assam: ['Sualkuchi', 'Hajo', 'Majuli'],
  Bihar: ['Rajgir', 'Barh', 'Harnaut'],
  Chhattisgarh: ['Arang', 'Rajim', 'Sirpur'],
  Goa: ['Assagao', 'Aldona', 'Saligao'],
  Gujarat: ['Adalaj', 'Modhera', 'Borsad'],
  Haryana: ['Sultanpur', 'Rakhigarhi', 'Kila Raipur'],
  'Himachal Pradesh': ['Pragpur', 'Naggar', 'Barot'],
  Jharkhand: ['Itkhori', 'Netarhat', 'Patratu'],
  Karnataka: ['Hampi', 'Aihole', 'Halebidu'],
  Kerala: ['Kumarakom', 'Kumbalangi', 'Mararikulam'],
  'Madhya Pradesh': ['Orchha', 'Maheshwar', 'Mandu'],
  Maharashtra: ['Ralegan Siddhi', 'Pimpalgaon Baswant', 'Shani Shingnapur'],
  Manipur: ['Andro', 'Moirang', 'Kakching'],
  Meghalaya: ['Mawlynnong', 'Nongriat', 'Sohra'],
  Mizoram: ['Reiek', 'Thenzawl', 'Hmuifang'],
  Nagaland: ['Khonoma', 'Touphema', 'Longwa'],
  Odisha: ['Raghurajpur', 'Pipili', 'Dhauli'],
  Punjab: ['Kila Raipur', 'Longowal', 'Virk'],
  Rajasthan: ['Samode', 'Khuri', 'Bishnoi Village'],
  Sikkim: ['Yuksom', 'Ravangla', 'Lachung'],
  'Tamil Nadu': ['Kuthalam', 'Keezhadi', 'Kollimalai'],
  Telangana: ['Pochampally', 'Pembarthi', 'Ramappa'],
  Tripura: ['Melaghar', 'Jampui', 'Kamalpur'],
  'Uttar Pradesh': ['Kakori', 'Bateshwar', 'Sarsai Nawar'],
  Uttarakhand: ['Mana', 'Munsiyari', 'Kanatal'],
  'West Bengal': ['Bishnupur', 'Joypur', 'Sonamukhi'],
  'Andaman and Nicobar Islands': ['Rangat', 'Diglipur', 'Wandoor'],
  Chandigarh: ['Manimajra', 'Dhanas', 'Kansal'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Khanvel', 'Dudhni', 'Nani Daman'],
  Delhi: ['Hauz Khas', 'Nangal Dewat', 'Jharoda Kalan'],
  'Jammu and Kashmir': ['Pahalgam', 'Aru', 'Gulmarg'],
  Ladakh: ['Hunder', 'Turtuk', 'Hemis'],
  Lakshadweep: ['Kalpeni', 'Agatti', 'Minicoy'],
  Puducherry: ['Bahour', 'Ariyankuppam', 'Thirunallar'],
};

const VILLAGE_SUGGESTIONS_BY_CITY = {
  Pune: ['Manjari', 'Pirangut', 'Uruli Kanchan', 'Mulshi'],
  Nashik: ['Pimpalgaon Baswant', 'Sinnar', 'Ojhar', 'Niphad'],
  Ludhiana: ['Doraha', 'Sahnewal', 'Jagraon', 'Raikot'],
  Anand: ['Borsad', 'Petlad', 'Sojitra', 'Umreth'],
  Meerut: ['Mawana', 'Sardhana', 'Hastinapur', 'Kharkhoda'],
  Karnal: ['Assandh', 'Indri', 'Nilokheri', 'Gharaunda'],
  Coimbatore: ['Annur', 'Sulur', 'Pollachi', 'Karamadai'],
  Warangal: ['Narsampet', 'Parkal', 'Dharmasagar', 'Wardhannapet'],
  Wayanad: ['Panamaram', 'Meppadi', 'Mananthavady', 'Sulthan Bathery'],
  Bardhaman: ['Kalna', 'Memari', 'Katwa', 'Guskara'],
  Indore: ['Depalpur', 'Mhow', 'Sanwer', 'Hatod'],
  Amritsar: ['Ajnala', 'Majitha', 'Attari', 'Jandiala Guru'],
  Nalanda: ['Hilsa', 'Rajgir', 'Islampur', 'Harnaut'],
  Dehradun: ['Vikasnagar', 'Doiwala', 'Kalsi', 'Chakrata'],
  Mysuru: ['Nanjangud', 'Hunsur', 'T. Narasipura', 'Heggadadevanakote'],
  Jaipur: ['Chomu', 'Bassi', 'Sambhar', 'Jamwa Ramgarh'],
  Almora: ['Ranikhet', 'Dwarahat', 'Someshwar', 'Bhikiyasain'],
  Belagavi: ['Khanapur', 'Bailhongal', 'Gokak', 'Hukkeri'],
  Shimla: ['Theog', 'Rohru', 'Jubbal', 'Rampur'],
  Thanjavur: ['Papanasam', 'Orathanadu', 'Pattukkottai', 'Thiruvaiyaru'],
};

export function districtsByState(state) {
  return INDIAN_LOCATIONS.districtsByState[state] || [];
}

export function getVillageSuggestions(state, city) {
  if (!state || !city) return [];

  const normalizedCity = city.trim().toLowerCase();
  const cityMatch = Object.keys(VILLAGE_SUGGESTIONS_BY_CITY).find(
    (name) => name.toLowerCase() === normalizedCity
  );

  return cityMatch
    ? VILLAGE_SUGGESTIONS_BY_CITY[cityMatch]
    : VILLAGE_SUGGESTIONS_BY_STATE[state] || [];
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