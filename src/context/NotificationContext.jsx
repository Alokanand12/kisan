import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { getCustomerStorageKey, isCustomerOrder } from '../utils/customerDashboardData';
import { useLanguage } from './LanguageContext';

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
  productUpdates: true,
  stockAlerts: true,
  announcements: true,
  email: true,
  push: false,
  sms: false,
};

function getAccountData(key, fallback) {
  const saved = getStorageItem(key, fallback);
  return saved && typeof saved === 'object' ? saved : fallback;
}

function getStatusKey(status) {
  return String(status || 'pending')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function getOrderEquivalentShipmentStatus(status) {
  const normalized = getStatusKey(status);
  if (['order_placed', 'order_confirmed', 'assigned'].includes(normalized)) return 'Processing';
  if (['picked_up', 'in_transit', 'out_for_delivery', 'attempted'].includes(normalized)) return 'Shipped';
  if (normalized === 'delivered') return 'Delivered';
  if (normalized === 'cancelled') return 'Cancelled';
  return normalized;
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
  const { t } = useLanguage();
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
      announcement: 'announcements',
      product: 'productUpdates',
      stock: 'stockAlerts',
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

  useEffect(() => {
    const handleProductUpdate = (event) => {
      const { product, previousProduct } = event.detail || {};
      if (!product || !previousProduct) return;
      const moderationBefore = String(previousProduct.moderationStatus || previousProduct.approvalStatus || 'approved').toLowerCase();
      const moderationAfter = String(product.moderationStatus || product.approvalStatus || 'approved').toLowerCase();
      const stockBefore = Number(previousProduct.stock ?? previousProduct.quantity ?? 0);
      const stockAfter = Number(product.stock ?? product.quantity ?? 0);
      const ownerId = product.ownerId ?? product.farmerId ?? product.userId;
      const ownerEmail = product.ownerEmail ?? product.farmerEmail;
      if (ownerId == null && !ownerEmail) return;
      const targetUser = { id: ownerId, email: ownerEmail };
      const targetKey = getCustomerStorageKey('kisansetu_notifications', targetUser);
      const targetPreferencesKey = getCustomerStorageKey(PREFERENCES_STORAGE_KEY, targetUser);
      const targetPreferences = {
        ...DEFAULT_PREFERENCES,
        ...getAccountData(targetPreferencesKey, {}),
      };
      const notificationsToAdd = [];

      if (moderationBefore !== moderationAfter && targetPreferences.productUpdates) {
        notificationsToAdd.push({
          id: `product-${product.id}-moderation-${moderationAfter}`,
          type: 'product',
          title: t('special.productUpdateTitle'),
          message: t('special.productApprovalChanged')
            .replace('{product}', product.name || 'Your product')
            .replace('{status}', t(`common.orderStatuses.${getStatusKey(moderationAfter)}`)),
          productId: product.id,
        });
      }

      if (stockBefore > 5 && stockAfter <= 5 && targetPreferences.stockAlerts) {
        notificationsToAdd.push({
          id: `stock-${product.id}-low`,
          type: 'stock',
          title: t('special.lowStockTitle'),
          message: t('special.lowStockMessage')
            .replace('{product}', product.name || 'Your product')
            .replace('{quantity}', String(Math.max(0, stockAfter))),
          productId: product.id,
        });
      }

      if (!notificationsToAdd.length) return;
      const stored = getStorageItem(targetKey, []);
      const current = Array.isArray(stored) ? stored : [];
      const fresh = notificationsToAdd.filter((notification) => !current.some((item) => item.id === notification.id));
      if (!fresh.length) return;
      const next = [...fresh.map((notification) => ({
        ...notification,
        timestamp: new Date().toISOString(),
        read: false,
      })), ...current];
      setStorageItem(targetKey, next);
      if (targetKey === notificationsKey) setNotifications(next);
    };

    window.addEventListener('kisansetu:product-updated', handleProductUpdate);
    return () => window.removeEventListener('kisansetu:product-updated', handleProductUpdate);
  }, [notificationsKey, t, user]);

  useEffect(() => {
    const handleShipmentUpdate = (event) => {
      const { shipment, previousShipment } = event.detail || {};
      if (!shipment || (previousShipment && previousShipment.status === shipment.status)) return;
      const status = getStatusKey(shipment.status);
      const recipients = [
        { id: shipment.customerId, email: shipment.customerEmail },
        ...(Array.isArray(shipment.farmerIds) ? shipment.farmerIds.map((id) => ({ id })) : []),
        ...(Array.isArray(shipment.items) ? shipment.items
          .filter((item) => item.ownerId || item.ownerEmail)
          .map((item) => ({ id: item.ownerId, email: item.ownerEmail })) : []),
      ];
      const uniqueTargets = new Map();
      recipients.forEach((recipient) => {
        if (recipient.id != null || recipient.email) {
          const key = getCustomerStorageKey('kisansetu_notifications', recipient);
          uniqueTargets.set(key, { recipient, key });
        }
      });

      uniqueTargets.forEach(({ recipient, key }) => {
        const preferencesKey = getCustomerStorageKey(PREFERENCES_STORAGE_KEY, recipient);
        const targetPreferences = {
          ...DEFAULT_PREFERENCES,
          ...getAccountData(preferencesKey, {}),
        };
        if (!targetPreferences.deliveryAlerts) return;
        const currentSaved = getStorageItem(key, []);
        const current = Array.isArray(currentSaved) ? currentSaved : [];
        const orderStatus = getOrderEquivalentShipmentStatus(status);
        const id = `shipment-${shipment.id}-${status}`;
        if (current.some((item) => item.id === id)
          || current.some((item) => item.type === 'order' && item.orderId === (shipment.orderId || shipment.orderIds?.[0]) && item.status === orderStatus)) return;
        const notification = {
          id,
          type: 'delivery',
          title: t('special.shipmentUpdateTitle'),
          message: t('special.shipmentStatusChanged')
            .replace('{shipmentId}', shipment.trackingNumber || shipment.id)
            .replace('{status}', t(`common.orderStatuses.${status}`)),
          orderId: shipment.orderId || shipment.orderIds?.[0],
          status: orderStatus,
          shipmentStatus: status,
          shipmentId: shipment.id,
          timestamp: new Date().toISOString(),
          read: false,
        };
        const next = [notification, ...current];
        setStorageItem(key, next);
        if (key === notificationsKey) setNotifications(next);
      });
    };

    window.addEventListener('kisansetu:shipment-updated', handleShipmentUpdate);
    return () => window.removeEventListener('kisansetu:shipment-updated', handleShipmentUpdate);
  }, [notificationsKey, t]);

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
              title: isDelivery ? t('special.orderDeliveredTitle') : t('special.orderUpdateTitle'),
              message: t('special.orderStatusChanged')
                .replace('{orderId}', String(order.id))
                .replace('{status}', t(`common.orderStatuses.${getStatusKey(status)}`)),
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
  }, [accountKey, orderStatusKey, preferences.deliveryAlerts, preferences.orderUpdates, t, user]);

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
