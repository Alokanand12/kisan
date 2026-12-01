import { createContext, useContext, useEffect, useState } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { DEMO_BULK_PRICE_TIERS, getBulkTier, getBulkUnitPrice, getMinimumOrderQuantity, getProductBasePrice } from '../utils/bulkPricing';

export const CartContext = createContext(null);

function normalizeCartItem(item) {
  const quantity = Math.max(0, Number(item.quantity) || 0);
  const basePrice = getProductBasePrice(item);
  const bulkPriceTiers = Array.isArray(item.bulkPriceTiers) ? item.bulkPriceTiers : DEMO_BULK_PRICE_TIERS;
  const bulkPricingEnabled = item.bulkPricingEnabled !== false;
  const price = bulkPricingEnabled ? getBulkUnitPrice(basePrice, quantity, bulkPriceTiers) : basePrice;
  const tier = bulkPricingEnabled ? getBulkTier(quantity, bulkPriceTiers) : null;
  return {
    ...item,
    basePrice,
    price,
    bulkPriceTiers,
    bulkPricingEnabled,
    bulkDiscountPercent: Number(tier?.discountPercent ?? tier?.discount ?? 0),
    minimumOrderQuantity: getMinimumOrderQuantity(item),
    stock: Math.max(0, Number(item.stock ?? item.quantity) || 0),
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = getStorageItem('kisansetu_cart', []);
    return Array.isArray(saved) ? saved.map(normalizeCartItem) : [];
  });

  useEffect(() => {
    setStorageItem('kisansetu_cart', items);
  }, [items]);

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = items.reduce(
    (sum, item) =>
      sum + (item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * (item.quantity || 0),
    0
  );
  const regularSubtotal = items.reduce(
    (sum, item) => sum + getProductBasePrice(item) * (item.quantity || 0),
    0,
  );
  const bulkSavings = Math.max(0, regularSubtotal - subtotal);

  const addToCart = (product, quantity = 1, options = {}) => {
    const amount = Number(quantity);
    const minimumOrderQuantity = getMinimumOrderQuantity(product);
    const stock = Math.max(0, Number(product.stock ?? product.quantity ?? 120) || 0);
    if (!Number.isFinite(amount) || amount < minimumOrderQuantity || amount > stock) return false;
    const bulkPriceTiers = Array.isArray(product.bulkPriceTiers) ? product.bulkPriceTiers : DEMO_BULK_PRICE_TIERS;
    const existingItem = items.find((item) => item.id === product.id);
    if (existingItem) {
      const nextQuantity = (Number(existingItem.quantity) || 0) + amount;
      if (nextQuantity > Math.min(stock, Number(existingItem.stock ?? stock))) return false;
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQuantity = (Number(existing.quantity) || 0) + amount;
        if (nextQuantity > Math.min(stock, Number(existing.stock ?? stock))) return prev;
        return prev.map((item) => item.id === product.id
          ? normalizeCartItem({
            ...item,
            ...product,
            quantity: nextQuantity,
            stock,
            basePrice: getProductBasePrice(product),
            bulkPriceTiers,
            bulkPricingEnabled: options.applyBulkPricing ?? existing.bulkPricingEnabled ?? true,
          })
          : item);
      }

      return [
        ...prev,
        normalizeCartItem({
          ...product,
          basePrice: getProductBasePrice(product),
          unit: product.unit || 'kg',
          stock,
          quantity: amount,
          bulkPriceTiers,
          bulkPricingEnabled: options.applyBulkPricing ?? true,
        }),
      ];
    });
    return true;
  };

  const updateQuantity = (productId, quantity) => {
    if (!Number.isFinite(quantity) || quantity < 1) return false;
    const currentItem = items.find((item) => item.id === productId);
    if (!currentItem
      || quantity < Math.max(1, Number(currentItem.minimumOrderQuantity) || 1)
      || quantity > Number(currentItem.stock)) return false;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const minimum = Math.max(1, Number(item.minimumOrderQuantity) || 1);
        if (quantity < minimum || quantity > Number(item.stock)) return item;
        return normalizeCartItem({ ...item, quantity });
      })
    );
    return true;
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
    bulkSavings,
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
