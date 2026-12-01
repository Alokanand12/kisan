import { createContext, useContext, useState } from 'react';
import { getStorageItem, removeStorageItem, setStorageItem } from '../utils/storage';

export const AuthContext = createContext(null);

const USER_STORAGE_KEY = 'kisansetu_user';
const USERS_LIST_KEY = 'kisansetu_demo_users';

function notifyUsersUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kisansetu:users-updated'));
  }
}

// Demo admin account seeded on first load
const DEMO_ADMIN = {
  id: 'admin-001',
  name: 'Admin User',
  email: 'admin@kisansetu.com',
  mobile: '9999999999',
  password: 'admin123',
  role: 'admin',
  avatar: null,
  createdAt: '2024-01-01T00:00:00.000Z',
};

export function getDashboardPath(role) {
  switch (role) {
    case 'farmer':
      return '/farmer-dashboard';
    case 'bulk':
      return '/customer-dashboard';
    case 'admin':
      return '/admin';
    case 'customer':
    default:
      return '/customer-dashboard';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStorageItem(USER_STORAGE_KEY, null));
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(user));

  // Seed demo admin account on first load
  const existingUsersInit = getStorageItem(USERS_LIST_KEY, []);
  const hasAdmin = existingUsersInit.some((u) => u.role === 'admin');
  if (!hasAdmin) {
    setStorageItem(USERS_LIST_KEY, [...existingUsersInit, DEMO_ADMIN]);
  }

  const registerUser = (userData) => {
    const existingUsers = getStorageItem(USERS_LIST_KEY, []);
    const newUser = {
      id: `user-${Date.now()}`,
      ...userData,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...existingUsers, newUser];
    setStorageItem(USERS_LIST_KEY, updatedUsers);
    notifyUsersUpdated();

    const sessionUser = { ...newUser };
    delete sessionUser.password;

    setStorageItem(USER_STORAGE_KEY, sessionUser);
    setUser(sessionUser);
    setIsAuthenticated(true);

    return {
      success: true,
      user: sessionUser,
      redirectPath: getDashboardPath(sessionUser.role),
    };
  };

  const loginUser = (identifier, password, expectedRole) => {
    const existingUsers = getStorageItem(USERS_LIST_KEY, []);
    const normalized = identifier.trim().toLowerCase();

    const matched = existingUsers.find(
      (u) =>
        (u.email && u.email.toLowerCase() === normalized) ||
        (u.mobile && u.mobile === identifier.trim())
    );

    if (!matched) {
      return {
        success: false,
        error: 'No demo account found with that email or mobile number. Please register first.',
      };
    }

    if (matched.password !== password) {
      return {
        success: false,
        error: 'Incorrect password. Please try again.',
      };
    }

    if (expectedRole && String(matched.role || '').toLowerCase() !== expectedRole) {
      return {
        success: false,
        errorCode: 'roleMismatch',
      };
    }

    if (matched.status && !['active', 'approved'].includes(String(matched.status).toLowerCase())) {
      return {
        success: false,
        error: 'This demo account is not active. Contact an administrator for assistance.',
      };
    }

    const sessionUser = { ...matched };
    delete sessionUser.password;

    setStorageItem(USER_STORAGE_KEY, sessionUser);
    setUser(sessionUser);
    setIsAuthenticated(true);

    return {
      success: true,
      user: sessionUser,
      redirectPath: getDashboardPath(sessionUser.role),
    };
  };

  const logout = () => {
    removeStorageItem(USER_STORAGE_KEY);
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateProfile = async (profileUpdates) => {
    if (!user) throw new Error('Sign in before updating your profile.');

    const nextUser = { ...user, ...profileUpdates };
    const users = getStorageItem(USERS_LIST_KEY, []);
    if (!Array.isArray(users)) throw new Error('Demo accounts could not be loaded.');

    let foundUser = false;
    const nextUsers = users.map((account) => {
      const matchesAccount = user.id
        ? String(account.id) === String(user.id)
        : String(account.email || '').trim().toLowerCase() === String(user.email || '').trim().toLowerCase();
      if (!matchesAccount) return account;
      foundUser = true;
      return { ...account, ...nextUser };
    });
    if (!foundUser) throw new Error('Demo account could not be found.');
    if (!setStorageItem(USERS_LIST_KEY, nextUsers) || !setStorageItem(USER_STORAGE_KEY, nextUser)) {
      throw new Error('Profile changes could not be saved in this browser.');
    }
    notifyUsersUpdated();

    setUser(nextUser);
    return nextUser;
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) throw new Error('Sign in before changing your password.');
    const users = getStorageItem(USERS_LIST_KEY, []);
    if (!Array.isArray(users)) throw new Error('Demo accounts could not be loaded.');

    let foundUser = false;
    let passwordMatches = false;
    const nextUsers = users.map((account) => {
      const matchesAccount = user.id
        ? String(account.id) === String(user.id)
        : String(account.email || '').trim().toLowerCase() === String(user.email || '').trim().toLowerCase();
      if (!matchesAccount) return account;
      foundUser = true;
      passwordMatches = account.password === currentPassword;
      return passwordMatches ? { ...account, password: newPassword } : account;
    });

    if (!foundUser) throw new Error('Demo account could not be found.');
    if (!passwordMatches) throw new Error('Current password is incorrect.');
    if (!setStorageItem(USERS_LIST_KEY, nextUsers)) {
      throw new Error('Password could not be saved in this browser.');
    }
    notifyUsersUpdated();
    return true;
  };

  const value = {
    user,
    isAuthenticated,
    setUser,
    setIsAuthenticated,
    registerUser,
    loginUser,
    logout,
    updateProfile,
    changePassword,
    getDashboardPath,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
