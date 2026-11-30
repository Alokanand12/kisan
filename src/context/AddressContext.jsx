import { createContext, useContext, useState, useEffect } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { AuthContext } from './AuthContext';
import { getCustomerStorageKey } from '../utils/customerDashboardData';

export const AddressContext = createContext(null);
const ADDRESS_STORAGE_KEY = 'kisansetu_saved_addresses';

export function AddressProvider({ children }) {
  const { user } = useContext(AuthContext);
  const storageKey = getCustomerStorageKey(ADDRESS_STORAGE_KEY, user);

  return (
    <AddressStateProvider key={storageKey} storageKey={storageKey}>
      {children}
    </AddressStateProvider>
  );
}

function AddressStateProvider({ children, storageKey }) {
  const [addresses, setAddresses] = useState(() => {
    const saved = getStorageItem(storageKey, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    setStorageItem(storageKey, addresses);
  }, [addresses, storageKey]);

  const addAddress = (addressData) => {
    const newAddress = {
      id: `addr-${Date.now()}`,
      ...addressData,
      isDefault: addresses.length === 0,
      createdAt: new Date().toISOString(),
    };
    setAddresses((prev) => {
      const updated = prev.map((a) => ({ ...a, isDefault: false }));
      return [newAddress, ...updated];
    });
    return newAddress;
  };

  const updateAddress = (id, updates) => {
    setAddresses((prev) => {
      let next = prev.map((addr) => {
        if (addr.id !== id) return updates.isDefault ? { ...addr, isDefault: false } : addr;
        return { ...addr, ...updates };
      });
      if (updates.isDefault === false && prev.some((addr) => addr.id === id && addr.isDefault) && next.length) {
        next = next.map((addr, index) => ({ ...addr, isDefault: index === 0 }));
      }
      return next;
    });
  };

  const deleteAddress = (id) => {
    setAddresses((prev) => {
      const filtered = prev.filter((addr) => addr.id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return filtered;
    });
  };

  const setDefaultAddress = (id) => {
    setAddresses((prev) =>
      prev.map((addr) => ({ ...addr, isDefault: addr.id === id }))
    );
  };

  const getDefaultAddress = () => {
    return addresses.find((a) => a.isDefault) || addresses[0] || null;
  };

  const value = {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    getDefaultAddress,
  };

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}

export function useAddresses() {
  const context = useContext(AddressContext);
  if (!context) {
    throw new Error('useAddresses must be used within an AddressProvider');
  }
  return context;
}