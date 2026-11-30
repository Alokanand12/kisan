import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { getStorageItem } from '../utils/storage';
import { getCustomerOrders } from '../utils/customerDashboardData';

export default function useCustomerOrders() {
  const { user } = useAuth();
  const { products } = useProducts();
  const [storedOrders, setStoredOrders] = useState(() => {
    const saved = getStorageItem('kisansetu_orders', []);
    return Array.isArray(saved) ? saved : [];
  });

  const refreshOrders = useCallback(() => {
    const saved = getStorageItem('kisansetu_orders', []);
    setStoredOrders(Array.isArray(saved) ? saved : []);
  }, []);

  useEffect(() => {
    window.addEventListener('kisansetu:orders-updated', refreshOrders);
    const handleStorage = (event) => {
      if (!event.key || event.key === 'kisansetu_orders') refreshOrders();
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('kisansetu:orders-updated', refreshOrders);
      window.removeEventListener('storage', handleStorage);
    };
  }, [refreshOrders]);

  return useMemo(
    () => getCustomerOrders(storedOrders, user, products),
    [storedOrders, user, products],
  );
}
