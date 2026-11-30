import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { getCustomerStorageKey, isCustomerOrder } from '../utils/customerDashboardData';

export const NotificationContext = createContext(null);

const PREFERENCES_STORAGE_KEY = 'kisansetu_customer_notification_preferences';
const ORDER_STATUS_STORAGE_KEY = 'kisansetu_customer_order_statuses';
const DEFAULT_PREFERENCES = {
  orderUpdates: true,
  deliveryAlerts: true,
  wishlistAlerts: true,
  promotions: false,
  backInStock: true,
  weeklyDigest: false,
  email: true,
  push: false,
  sms: false,
};

function getAccountData(key, fallback) {
  const saved = getStorageItem(key, fallback);
  return saved && typeof saved === 'object' ? saved : fallback;
}

export function NotificationProvider({ children }) {
  const { user } = useContext(AuthContext);
  const accountKey = user?.id || user?.email || 'guest';
  return (
    <NotificationStateProvider key={accountKey} user={user}>
      {children}
    </NotificationStateProvider>
  );
}

function NotificationStateProvider({ children, user }) {
  const accountKey = user?.id || user?.email || 'guest';
  const notificationsKey = getCustomerStorageKey('kisansetu_notifications', user);
  const preferencesKey = getCustomerStorageKey(PREFERENCES_STORAGE_KEY, user);
  const orderStatusKey = getCustomerStorageKey(ORDER_STATUS_STORAGE_KEY, user);
  const [notifications, setNotifications] = useState(() => {
    const saved = getStorageItem(notificationsKey, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    ...getAccountData(preferencesKey, {}),
  }));

  useEffect(() => {
    setStorageItem(notificationsKey, notifications);
  }, [notifications, notificationsKey]);

  useEffect(() => {
    setStorageItem(preferencesKey, preferences);
  }, [preferences, preferencesKey]);

  const addNotification = useCallback((notification) => {
    const preferenceByType = {
      order: 'orderUpdates',
      delivery: 'deliveryAlerts',
      wishlist: 'wishlistAlerts',
      promotion: 'promotions',
    };
    const preference = preferenceByType[notification.type];
    if (preference && !preferences[preference]) return null;

    const newNotification = {
      id: notification.id || `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      read: false,
      timestamp: new Date().toISOString(),
      ...notification,
    };
    setNotifications((current) => [newNotification, ...current]);
    return newNotification;
  }, [preferences]);

  const markAsRead = useCallback((id) => {
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);

  const deleteNotification = useCallback((id) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  const updatePreferences = useCallback((updates) => {
    setPreferences((current) => ({ ...current, ...updates }));
  }, []);

  useEffect(() => {
    if (!user) return undefined;

    const syncOrderUpdates = () => {
      const savedOrders = getStorageItem('kisansetu_orders', []);
      if (!Array.isArray(savedOrders)) return;
      const customerOrders = savedOrders.filter((order) => isCustomerOrder(order, user));
      const previousStatuses = getAccountData(orderStatusKey, null);
      const currentStatuses = {};
      const changedOrders = [];

      customerOrders.forEach((order) => {
        const status = String(order.status || 'pending');
        currentStatuses[String(order.id)] = status;
        if (previousStatuses && previousStatuses[String(order.id)] && previousStatuses[String(order.id)] !== status) {
          changedOrders.push({ order, status });
        }
      });

      setStorageItem(orderStatusKey, currentStatuses);
      if (!changedOrders.length) return;

      setNotifications((current) => {
        const next = [...current];
        changedOrders.forEach(({ order, status }) => {
          const isDelivery = status.toLowerCase().includes('deliver');
          if (isDelivery ? !preferences.deliveryAlerts : !preferences.orderUpdates) return;
          const exists = next.some((item) => item.orderId === order.id && item.status === status);
          if (!exists) {
            next.unshift({
              id: `order-${order.id}-${status}`,
              orderId: order.id,
              status,
              type: isDelivery ? 'delivery' : 'order',
              title: isDelivery ? 'Order delivered' : 'Order update',
              message: `Order ${order.id} is now ${status}.`,
              timestamp: new Date().toISOString(),
              read: false,
            });
          }
        });
        return next;
      });
    };

    syncOrderUpdates();
    window.addEventListener('kisansetu:orders-updated', syncOrderUpdates);
    const handleStorage = (event) => {
      if (!event.key || event.key === 'kisansetu_orders') syncOrderUpdates();
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('kisansetu:orders-updated', syncOrderUpdates);
      window.removeEventListener('storage', handleStorage);
    };
  }, [accountKey, orderStatusKey, preferences.deliveryAlerts, preferences.orderUpdates, user]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAll,
      preferences,
      updatePreferences,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
}
