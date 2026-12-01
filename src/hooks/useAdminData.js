import { useCallback, useEffect, useMemo, useState } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';

const USERS_KEY = 'kisansetu_demo_users';
const ORDERS_KEY = 'kisansetu_orders';
const ACTIVITY_KEY = 'kisansetu_admin_activity_logs';

function readArray(key) {
  const value = getStorageItem(key, []);
  return Array.isArray(value) ? value : [];
}

function toSafeUser(user) {
  const safeUser = { ...user };
  delete safeUser.password;
  return {
    ...safeUser,
    id: String(user.id ?? user.email ?? user.mobile ?? ''),
    name: user.name || user.farmName || user.businessName || 'Unnamed account',
    email: user.email || '',
    phone: user.mobile || user.phone || '',
    role: user.role || 'customer',
    status: String(user.status || (user.isActive === false ? 'inactive' : 'active')).toLowerCase(),
  };
}

function persist(key, value, eventName) {
  if (!setStorageItem(key, value)) {
    throw new Error(`Could not save admin demo data in "${key}".`);
  }
  if (typeof window !== 'undefined' && eventName) {
    window.dispatchEvent(new CustomEvent(eventName));
  }
}

export function useAdminData() {
  const [users, setUsers] = useState(() => readArray(USERS_KEY).map(toSafeUser));
  const [orders, setOrders] = useState(() => readArray(ORDERS_KEY));
  const [activity, setActivity] = useState(() => readArray(ACTIVITY_KEY));

  const refreshUsers = useCallback(() => setUsers(readArray(USERS_KEY).map(toSafeUser)), []);
  const refreshOrders = useCallback(() => setOrders(readArray(ORDERS_KEY)), []);
  const refreshActivity = useCallback(() => setActivity(readArray(ACTIVITY_KEY)), []);

  useEffect(() => {
    const refresh = () => {
      refreshUsers();
      refreshOrders();
      refreshActivity();
    };
    const handleStorage = (event) => {
      if (!event.key || [USERS_KEY, ORDERS_KEY, ACTIVITY_KEY].includes(event.key)) refresh();
    };

    window.addEventListener('kisansetu:users-updated', refreshUsers);
    window.addEventListener('kisansetu:orders-updated', refreshOrders);
    window.addEventListener('kisansetu:admin-activity-updated', refreshActivity);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('kisansetu:users-updated', refreshUsers);
      window.removeEventListener('kisansetu:orders-updated', refreshOrders);
      window.removeEventListener('kisansetu:admin-activity-updated', refreshActivity);
      window.removeEventListener('storage', handleStorage);
    };
  }, [refreshActivity, refreshOrders, refreshUsers]);

  const recordActivity = useCallback((action, entityType, entityId, details = '') => {
    const actor = getStorageItem('kisansetu_user', null);
    const entry = {
      id: `admin-activity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      action,
      entityType,
      entityId: String(entityId ?? ''),
      details,
      actor: actor?.name || 'Demo administrator',
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    persist(ACTIVITY_KEY, [entry, ...readArray(ACTIVITY_KEY)].slice(0, 500), 'kisansetu:admin-activity-updated');
    return entry;
  }, []);

  const updateUser = useCallback((id, updates) => {
    const rawUsers = readArray(USERS_KEY);
    const user = rawUsers.find((entry) => String(entry.id) === String(id));
    if (!user) return false;
    const safeUpdates = { ...updates };
    delete safeUpdates.password;
    const nextUsers = rawUsers.map((entry) => (
      String(entry.id) === String(id) ? { ...entry, ...safeUpdates, id: entry.id } : entry
    ));
    persist(USERS_KEY, nextUsers, 'kisansetu:users-updated');
    recordActivity('Updated user', 'user', id, `Account status: ${safeUpdates.status || user.status || 'active'}`);
    return true;
  }, [recordActivity]);

  const updateOrder = useCallback((id, updates) => {
    const currentOrders = readArray(ORDERS_KEY);
    const order = currentOrders.find((entry) => String(entry.id) === String(id));
    if (!order) return false;
    const nextOrders = currentOrders.map((entry) => (
      String(entry.id) === String(id)
        ? { ...entry, ...updates, id: entry.id, updatedAt: new Date().toISOString() }
        : entry
    ));
    persist(ORDERS_KEY, nextOrders, 'kisansetu:orders-updated');
    recordActivity('Updated order', 'order', id, `Order status: ${updates.status || order.status || 'unchanged'}`);
    return true;
  }, [recordActivity]);

  const refresh = useCallback(() => {
    refreshUsers();
    refreshOrders();
    refreshActivity();
  }, [refreshActivity, refreshOrders, refreshUsers]);

  return useMemo(() => ({
    users,
    orders,
    activity,
    updateUser,
    updateOrder,
    recordActivity,
    refresh,
  }), [users, orders, activity, updateUser, updateOrder, recordActivity, refresh]);
}

export function exportCsv(filename, rows) {
  if (!rows.length) return false;
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const content = [headers, ...rows.map((row) => headers.map((header) => row[header]))]
    .map((row) => row.map(escape).join(','))
    .join('\r\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
  return true;
}
