import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Search } from 'lucide-react';
import { applyProductImageFallback } from '../../utils/productImageFallback';
import './ProductQuickViewDrawer.css';

const ProductQuickViewDrawer = ({ products, onClose, selectedCategory, selectedFarmer, onProductSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter(product => {
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const matchesFarmer = !selectedFarmer || product.farmerName === selectedFarmer;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesFarmer && matchesSearch;
  });

  return (
    <motion.div
      className="product-quick-view-drawer"
      initial={{ transform: 'translateX(100%)' }}
      animate={{ transform: 'translateX(0)' }}
      exit={{ transform: 'translateX(100%)' }}
      transition={{ duration: 0.3 }}
    >
      <div className="drawer-header">
        <button className="drawer-close" onClick={onClose} aria-label="Close drawer">
          <X size={24} />
        </button>
        <h2>Products</h2>
        <div className="drawer-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="no-products">
          No products found
        </div>
      ) : (
        <div className="drawer-products">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              className="drawer-product"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onProductSelect(product)}
            >
              <div className="drawer-product-image">
                <img
                  src={product.image}
                  alt={product.name}
                  className="drawer-product-thumb"
                  loading="lazy"
                  onError={(event) => applyProductImageFallback(event, product.category, product.name)}
                />
              </div>
              <div className="drawer-product-info">
                <h3 className="drawer-product-name">{product.name}</h3>
                <p className="drawer-product-farmer">{product.farmerName}</p>
                <p className="drawer-product-price">
                  ₹{product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0}/{product.unit || 'kg'}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default ProductQuickViewDrawer;