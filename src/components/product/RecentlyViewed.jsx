import { motion } from 'framer-motion';
import { Heart, ShoppingCartPlus, Clock } from 'lucide-react';
import { useMemo, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ProductContext } from '../../context/ProductContext';
import { useCart } from '../../context/CartContext';
import { WishlistContext } from '../../context/WishlistContext';
import { NotificationContext } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { applyProductImageFallback } from '../../utils/productImageFallback';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import { getMinimumOrderQuantity } from '../../utils/bulkPricing';
import './RecentlyViewed.css';

const RECENTLY_VIEWED_KEY = 'kisansetu_recently_viewed';
const MAX_RECENT = 5;

function getRecentlyViewedKey(user) {
  const userKey = user?.id || user?.email;
  return userKey
    ? `${RECENTLY_VIEWED_KEY}:${encodeURIComponent(userKey)}`
    : RECENTLY_VIEWED_KEY;
}

const RecentlyViewed = ({ currentProductId }) => {
  const { user } = useAuth();
  const storageKey = getRecentlyViewedKey(user);
  return (
    <RecentlyViewedList
      key={storageKey}
      currentProductId={currentProductId}
      storageKey={storageKey}
    />
  );
};

function RecentlyViewedList({ currentProductId, storageKey }) {
  const { products } = useContext(ProductContext);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { addNotification } = useContext(NotificationContext);

  const recentProducts = useMemo(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return [];

    try {
      const parsed = JSON.parse(saved);
      return parsed
        .map(id => products.find(p => p.id === id))
        .filter(Boolean)
        .filter(isMarketplaceProductVisible)
        .filter(p => p.id !== currentProductId)
        .slice(0, MAX_RECENT);
    } catch (error) {
      console.warn('Failed to parse recently viewed:', error);
      return [];
    }
  }, [products, currentProductId, storageKey]);

  const handleAddToCart = (product) => {
    if (!addToCart(product, getMinimumOrderQuantity(product))) {
      addNotification({
        title: 'Unable to add item',
        message: `${product.name} is unavailable in the requested quantity.`,
        type: 'warning',
      });
      return;
    }
    addNotification({
      title: 'Added to Cart',
      message: `${product.name} added to cart`,
      type: 'success',
    });
  };

  const handleToggleWishlist = (product) => {
    const alreadyInWishlist = isInWishlist(product.id);

    if (alreadyInWishlist) {
      addNotification({
        title: 'Removed from Wishlist',
        message: `${product.name} removed from wishlist`,
        type: 'info',
      });
    } else {
      addNotification({
        title: 'Added to Wishlist',
        message: `${product.name} added to wishlist`,
        type: 'success',
      });
    }

    toggleWishlist(product);
  };

  if (recentProducts.length === 0) return null;

  return (
    <motion.section
      className="recently-viewed"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="recent-header">
        <div className="header-left">
          <Clock size={20} />
          <h2>Recently Viewed</h2>
        </div>
      </div>

      <div className="recent-carousel">
        {recentProducts.map((product, index) => (
          <motion.article
            key={product.id}
            className="recent-card"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ delay: index * 0.08 }}
          >
            <Link to={`/product/${product.id}`} className="recent-link">
              <div className="recent-image-wrapper">
                <img
                  src={product.image}
                  alt={product.name}
                  className="recent-image"
                  loading="lazy"
                  onError={(event) => applyProductImageFallback(event, product.category, product.name)}
                />
                <button
                  className="recent-wishlist"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleToggleWishlist(product);
                  }}
                  aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  {isInWishlist(product.id) ? (
                    <Heart size={18} className="filled" />
                  ) : (
                    <Heart size={18} />
                  )}
                </button>
              </div>

              <div className="recent-info">
                <span className="recent-category">{product.category}</span>
                <h3 className="recent-name">{product.name}</h3>
                <p className="recent-farmer">{product.farmerName}</p>
                <div className="recent-footer">
                  <span className="recent-price">
                    ₹{product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0}/{product.unit || 'kg'}
                  </span>
                  <span className="recent-location">{product.location}</span>
                </div>
              </div>
            </Link>

            <button
              className="recent-cart-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart(product);
              }}
            >
              <ShoppingCartPlus size={16} /> Add to Cart
            </button>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
};

export const addToRecentlyViewed = (productId, user = null) => {
  const storageKey = getRecentlyViewedKey(user);
  try {
    const saved = localStorage.getItem(storageKey);
    const recent = saved ? JSON.parse(saved) : [];

    const filtered = recent.filter(id => id !== productId);
    const updated = [productId, ...filtered].slice(0, MAX_RECENT);

    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to save recently viewed:', e);
  }
}

export default RecentlyViewed;