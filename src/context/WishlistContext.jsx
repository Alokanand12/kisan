import { createContext, useContext, useState, useEffect } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { AuthContext } from './AuthContext';

export const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = 'kisansetu_wishlist';

export function WishlistProvider({ children }) {
  const { user } = useContext(AuthContext);
  const userKey = user?.id || user?.email || 'guest';
  const storageKey = userKey === 'guest'
    ? WISHLIST_STORAGE_KEY
    : `${WISHLIST_STORAGE_KEY}:${encodeURIComponent(userKey)}`;

  return (
    <WishlistStateProvider key={storageKey} storageKey={storageKey}>
      {children}
    </WishlistStateProvider>
  );
}

function WishlistStateProvider({ children, storageKey }) {
  const [items, setItems] = useState(() => getStorageItem(storageKey, []));

  useEffect(() => {
    setStorageItem(storageKey, items);
  }, [items, storageKey]);

  const addToWishlist = (product) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === product.id)) return prev;
      return [...prev, { ...product, addedAt: new Date().toISOString() }];
    });
  };

  const removeFromWishlist = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const toggleWishlist = (product) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === product.id)) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, { ...product, addedAt: new Date().toISOString() }];
    });
  };

  const isInWishlist = (productId) => {
    return items.some((item) => item.id === productId);
  };

  const clearWishlist = () => setItems([]);

  const value = {
    items,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
    totalItems: items.length,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}