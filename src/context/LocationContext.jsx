import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { getStorageItem, setStorageItem, removeStorageItem } from '../utils/storage.js';

const LocationContext = createContext(null);
const LOCATION_STORAGE_KEY = 'kisansetu_user_location';

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(() => {
    return getStorageItem(LOCATION_STORAGE_KEY, null);
  });

  const [locationInput, setLocationInput] = useState({
    state: '',
    district: '',
    city: '',
    pinCode: ''
  });

  const setLocation = (newLocation) => {
    setLocationState(newLocation);
    setStorageItem(LOCATION_STORAGE_KEY, newLocation);
  };

  const clearLocation = () => {
    setLocationState(null);
    setLocationInput({ state: '', district: '', city: '', pinCode: '' });
    removeStorageItem(LOCATION_STORAGE_KEY);
  };

  const updateLocationInput = (field, value) => {
    setLocationInput((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const hasLocation = !!location;

  const value = {
    location,
    setLocation,
    clearLocation,
    hasLocation,
    locationInput,
    updateLocationInput,
    LOCATION_STORAGE_KEY
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}