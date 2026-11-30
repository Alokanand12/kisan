import { createContext, useContext, useEffect, useState } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => getStorageItem('kisansetu_cart', []));

  useEffect(() => {
    setStorageItem('kisansetu_cart', items);
  }, [items]);

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = items.reduce(
    (sum, item) =>
      sum + (item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * (item.quantity || 0),
    0
  );

  const addToCart = (product, quantity = 1) => {
    const price = product.price ?? product.pricePerUnit ?? product.pricePerKg ?? 0;
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: (item.quantity || 0) + quantity }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          price,
          unit: product.unit || 'kg',
          stock: product.stock ?? product.quantity ?? 120,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (!Number.isFinite(quantity) || quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => setItems([]);

  const value = {
    items,
    setItems,
    itemCount,
    totalItems: itemCount,
    subtotal,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
