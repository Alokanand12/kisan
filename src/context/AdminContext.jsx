import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';

export const AdminContext = createContext(null);
const ADMIN_NOTIFICATIONS_KEY = 'kisansetu_admin_notifications';
const LEGACY_SEED_NOTIFICATION_IDS = new Set([
  'admin-notif-1',
  'admin-notif-2',
  'admin-notif-3',
  'admin-notif-4',
]);

function getInitialNotifications() {
  const saved = getStorageItem(ADMIN_NOTIFICATIONS_KEY, []);
  return Array.isArray(saved)
    ? saved.filter((notification) => !LEGACY_SEED_NOTIFICATION_IDS.has(notification.id))
    : [];
}

export function AdminProvider({ children }) {
  const [notifications, setNotifications] = useState(getInitialNotifications);

  useEffect(() => {
    setStorageItem(ADMIN_NOTIFICATIONS_KEY, notifications);
  }, [notifications]);

  const addNotification = useCallback((notification) => {
    const newNotification = {
      id: `admin-notif-${Date.now()}`,
      ...notification,
      time: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  }, []);

  useEffect(() => {
    const handleOrdersUpdated = () => {
      const orders = getStorageItem('kisansetu_orders', []);
      if (!Array.isArray(orders)) return;
      const latestOrder = [...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];
      if (!latestOrder?.id) return;
      setNotifications((current) => {
        if (current.some((item) => item.relatedId === latestOrder.id)) return current;
        return [{
          id: `admin-notif-order-${latestOrder.id}`,
          title: 'Marketplace order received',
          message: `Order ${latestOrder.id} is ready for fulfilment review.`,
          type: 'order',
          time: latestOrder.createdAt || new Date().toISOString(),
          read: false,
          relatedId: latestOrder.id,
        }, ...current];
      });
    };
    window.addEventListener('kisansetu:orders-updated', handleOrdersUpdated);
    return () => window.removeEventListener('kisansetu:orders-updated', handleOrdersUpdated);
  }, []);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    unreadCount,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminNotifications() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdminNotifications must be used within an AdminProvider');
  }
  return context;
}