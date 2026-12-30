import { createContext, useContext, useEffect, useState } from 'react';
import initialProducts from '../data/products';
import { getStorageItem, setStorageItem } from '../utils/storage';

export const ProductContext = createContext(null);
const PRODUCTS_STORAGE_KEY = 'kisansetu_products';
const PRODUCTS_STORAGE_VERSION_KEY = 'kisansetu_products_version';
const CATEGORIES_STORAGE_KEY = 'kisansetu_categories';
const PRODUCTS_STORAGE_VERSION = 2;

function getNumericPrice(product) {
  const candidates = [
    product?.price,
    product?.pricePerUnit,
    product?.pricePerKg,
  ];
  for (const candidate of candidates) {
    if (candidate === '' || candidate === null || candidate === undefined) continue;
    const numeric = Number(candidate);
    if (Number.isFinite(numeric) && numeric > 0) return numeric;
  }
  return null;
}

function isOwnedProduct(product) {
  return Boolean(product?.ownerId ?? product?.farmerId);
}

function normalizeProduct(product) {
  const price = getNumericPrice(product) ?? 0;
  const rawQuantity = product.quantity ?? product.stock;
  const quantity = rawQuantity === undefined || rawQuantity === null || rawQuantity === ''
    ? 120
    : Math.max(0, Number(rawQuantity) || 0);
  const stock = product.stock === undefined || product.stock === null || product.stock === ''
    ? quantity
    : Math.max(0, Number(product.stock) || 0);
  const moderationStatus = product.moderationStatus || product.approvalStatus || 'approved';
  return {
    ...product,
    price,
    pricePerUnit: getNumericPrice(product) ?? price,
    quantity,
    stock,
    unit: product.unit || 'kg',
    status: product.status || 'Active',
    moderationStatus,
    approvalStatus: moderationStatus,
    description: product.description || 'Freshly harvested farm produce.',
  };
}

function getInitialProducts() {
  const saved = getStorageItem(PRODUCTS_STORAGE_KEY, null);
  const savedVersion = getStorageItem(PRODUCTS_STORAGE_VERSION_KEY, null);
  const savedProducts = Array.isArray(saved) ? saved : [];
  const ownedProducts = savedProducts.filter(isOwnedProduct);
  const hasInvalidUnownedProduct = savedProducts.some(
    (product) => !isOwnedProduct(product) && getNumericPrice(product) === null,
  );
  const canUseSaved = savedVersion === PRODUCTS_STORAGE_VERSION
    && savedProducts.length > 0
    && !hasInvalidUnownedProduct;

  if (canUseSaved) return savedProducts.map(normalizeProduct);

  const seedProducts = initialProducts.map((product) => ({
    ...normalizeProduct(product),
    harvestDate: product.harvestDate ?? '2026-11-20',
  }));
  return [...ownedProducts.map(normalizeProduct), ...seedProducts];
}

function getInitialCategories(products) {
  const saved = getStorageItem(CATEGORIES_STORAGE_KEY, null);
  if (Array.isArray(saved)) return saved;
  return [...new Set(products.map((product) => product.category).filter(Boolean))]
    .map((name, index) => ({
      id: `category-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      status: 'active',
      createdAt: new Date().toISOString(),
      sortOrder: index,
    }));
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(getInitialProducts);
  const [categories, setCategories] = useState(() => getInitialCategories(initialProducts));

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setStorageItem(PRODUCTS_STORAGE_KEY, products);
  }, [products]);

  useEffect(() => {
    setStorageItem(PRODUCTS_STORAGE_VERSION_KEY, PRODUCTS_STORAGE_VERSION);
  }, []);

  useEffect(() => {
    setStorageItem(CATEGORIES_STORAGE_KEY, categories);
  }, [categories]);

  const addProduct = (productData) => {
    const newProduct = {
      id: `prod-${Date.now()}`,
      ...productData,
      status: productData.status || 'Active',
      availability: productData.status === 'Out of Stock' ? 'Out of Stock (Demo)' : 'In Stock (Demo)',
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id, updates) => {
    const previousProduct = products.find((item) => String(item.id) === String(id));
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = updates.status ?? item.status;
        return {
          ...item,
          ...updates,
          ...(updates.price !== undefined ? { pricePerUnit: Number(updates.price) || 0 } : {}),
          ...(updates.stock !== undefined ? { quantity: Number(updates.stock) || 0 } : {}),
          ...(updates.moderationStatus !== undefined
            ? { approvalStatus: updates.moderationStatus }
            : updates.approvalStatus !== undefined
              ? { moderationStatus: updates.approvalStatus }
              : {}),
          status: nextStatus,
          availability: nextStatus.toLowerCase() === 'out of stock'
            || (updates.stock !== undefined && Number(updates.stock) <= 0)
            ? 'Out of Stock (Demo)'
            : item.availability || 'In Stock (Demo)',
        };
      })
    );
    if (previousProduct && typeof window !== 'undefined') {
      const approvalStatus = updates.moderationStatus
        ?? updates.approvalStatus
        ?? previousProduct.moderationStatus
        ?? previousProduct.approvalStatus
        ?? 'approved';
      window.dispatchEvent(new CustomEvent('kisansetu:product-updated', {
        detail: {
          previousProduct,
          product: {
            ...previousProduct,
            ...updates,
            moderationStatus: approvalStatus,
            approvalStatus,
            quantity: updates.stock ?? updates.quantity ?? previousProduct.quantity,
            stock: updates.stock ?? updates.quantity ?? previousProduct.stock,
          },
        },
      }));
    }
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleAvailability = (id) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = item.status === 'Active' ? 'Out of Stock' : 'Active';
        return {
          ...item,
          status: nextStatus,
          availability:
            nextStatus === 'Out of Stock' ? 'Out of Stock (Demo)' : 'In Stock (Demo)',
        };
      })
    );
  };

  const addCategory = (category) => {
    const nextCategory = {
      ...category,
      id: category.id || `category-${Date.now()}`,
      slug: category.slug || category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      status: category.status || 'active',
      createdAt: category.createdAt || new Date().toISOString(),
      sortOrder: category.sortOrder ?? categories.length,
    };
    setCategories((prev) => [...prev, nextCategory]);
    return nextCategory;
  };

  const updateCategory = (id, updates) => {
    setCategories((prev) => prev.map((category) => (
      String(category.id) === String(id) ? { ...category, ...updates, id: category.id } : category
    )));
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((category) => String(category.id) !== String(id)));
  };

  const renameCategoryProducts = (oldName, newName) => {
    setProducts((prev) => prev.map((product) => (
      product.category === oldName ? { ...product, category: newName } : product
    )));
  };

  const value = {
    products,
    setProducts,
    categories,
    setCategories,
    loading,
    setLoading,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleAvailability,
    addCategory,
    updateCategory,
    deleteCategory,
    renameCategoryProducts,
  };

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}
