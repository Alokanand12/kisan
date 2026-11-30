import { createContext, useContext, useState, useEffect } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';

export const AdminContext = createContext(null);
const ADMIN_NOTIFICATIONS_KEY = 'kisansetu_admin_notifications';

const INITIAL_ADMIN_NOTIFICATIONS = [
  {
    id: 'admin-notif-1',
    title: 'New Farmer Registration',
    message: 'Rajesh Kumar from Maharashtra has registered as a farmer.',
    type: 'farmer_registration',
    time: new Date(Date.now() - 3600000).toISOString(),
    read: false,
    relatedId: 'user-1',
  },
  {
    id: 'admin-notif-2',
    title: 'New Customer Registration',
    message: 'Priya Sharma has created a new customer account.',
    type: 'customer_registration',
    time: new Date(Date.now() - 7200000).toISOString(),
    read: false,
    relatedId: 'user-2',
  },
  {
    id: 'admin-notif-3',
    title: 'New Product Listing',
    message: 'Alphonso Mango (Hapus) listed by Rajesh Kumar.',
    type: 'product_listing',
    time: new Date(Date.now() - 10800000).toISOString(),
    read: true,
    relatedId: 'prod-1',
  },
  {
    id: 'admin-notif-4',
    title: 'New Order Placed',
    message: 'Order ORD-A1B2C3D4 placed by customer Anjali.',
    type: 'order',
    time: new Date(Date.now() - 14400000).toISOString(),
    read: true,
    relatedId: 'ORD-A1B2C3D4',
  },
];

export function AdminProvider({ children }) {
  const [notifications, setNotifications] = useState(() =>
    getStorageItem(ADMIN_NOTIFICATIONS_KEY, INITIAL_ADMIN_NOTIFICATIONS)
  );

  useEffect(() => {
    setStorageItem(ADMIN_NOTIFICATIONS_KEY, notifications);
  }, [notifications]);

  const addNotification = (notification) => {
    const newNotification = {
      id: `admin-notif-${Date.now()}`,
      ...notification,
      time: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  };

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