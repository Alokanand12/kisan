import { motion, AnimatePresence } from 'framer-motion';
import { useContext } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Heart,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { CartContext } from '../../context/CartContext';
import { WishlistContext } from '../../context/WishlistContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate, Link } from 'react-router-dom';
import { applyProductImageFallback } from '../../utils/productImageFallback';
import { getMinimumOrderQuantity } from '../../utils/bulkPricing';
import { getDeliveryCharges } from '../../utils/deliveryFee';

export default function CustomerCart() {
  const { items, updateQuantity, removeItem, subtotal, bulkSavings, itemCount } = useContext(CartContext);
  const { toggleWishlist, isInWishlist } = useContext(WishlistContext);
  const { t } = useLanguage();
  const navigate = useNavigate();

  const {
    deliveryFee,
    platformFee,
    totalDeliveryFee,
    freeDeliveryThreshold,
    remainingForFreeDelivery,
  } = getDeliveryCharges(subtotal);
  const total = subtotal + totalDeliveryFee;

  const handleUpdateQty = (productId, delta) => {
    const item = items.find(i => i.id === productId);
    if (item) {
      const newQty = item.quantity + delta;
      if (newQty >= getMinimumOrderQuantity(item) && newQty <= item.stock) {
        updateQuantity(productId, newQty);
      }
    }
  };

  const handleMoveToWishlist = (product) => {
    toggleWishlist(product);
    removeItem(product.id);
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="customer-cart">
        <div className="section-header">
          <h2 className="section-title">{t('pages.cart.title')}</h2>
          <p className="section-subtitle">Your selected items are waiting for you</p>
        </div>
        <motion.div
          className="empty-state"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="empty-state-icon" style={{ fontSize: '64px' }}>🛒</div>
          <h3 className="empty-state-title">{t('pages.cart.empty')}</h3>
          <p className="empty-state-text">
            {t('pages.cart.emptyText')}
          </p>
          <Link to="/marketplace" className="btn-primary">
            <ArrowLeft size={16} /> {t('pages.cart.continue')}
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="customer-cart">
      <div className="section-header">
        <div>
          <h2 className="section-title">{t('pages.cart.title')}</h2>
          <p className="section-subtitle">
            {t('pages.cart.itemsInCart').replace('{count}', String(itemCount))}
          </p>
        </div>
      </div>

      <motion.div
        className="cart-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Cart Items */}
        <motion.div className="cart-items">
          <AnimatePresence>
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                className="cart-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="cart-item-image" style={{ fontSize: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {typeof item.image === 'string' && /^https?:\/\//i.test(item.image) ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(event) => applyProductImageFallback(event, item.category, item.name)}
                    />
                  ) : (
                    item.image || '🧺'
                  )}
                </div>
                <div className="cart-item-info">
                  <h4 className="cart-item-name">{item.name}</h4>
                  <p className="cart-item-farmer">{item.farmerName || item.farmer || 'KisanSetu farmer'}</p>
                  <div className="cart-item-meta">
                    <span className="cart-item-price">
                      ₹{item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0}/{item.unit || 'kg'}
                    </span>
                    <span className="cart-item-stock">
                      {item.stock < 10 ? (
                        <>
                          <AlertCircle size={12} style={{ color: 'var(--color-error)' }} />
                          Only {item.stock} left in stock
                        </>
                      ) : (
                        'In Stock'
                      )}
                    </span>
                  </div>
                  {item.bulkDiscountPercent > 0 && (
                    <small className="cart-item-bulk-discount">
                      {t('special.bulkDiscountApplied').replace('{percent}', String(item.bulkDiscountPercent))}
                    </small>
                  )}
                  <div className="quantity-control">
                    <button
                      className="quantity-btn"
                      onClick={() => handleUpdateQty(item.id, -1)}
                      disabled={item.quantity <= getMinimumOrderQuantity(item)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="quantity-value">{item.quantity}</span>
                    <button
                      className="quantity-btn"
                      onClick={() => handleUpdateQty(item.id, 1)}
                      disabled={item.quantity >= item.stock}
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                <div className="cart-item-subtotal">
                  ₹{(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * item.quantity}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                  <button
                    className="cart-item-remove"
                    onClick={() => handleMoveToWishlist(item)}
                    aria-label="Move to wishlist"
                    title="Move to Wishlist"
                  >
                    <Heart size={20} style={{ color: isInWishlist(item.id) ? 'var(--color-error)' : 'var(--color-text-secondary)' }} />
                  </button>
                  <button
                    className="cart-item-remove"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Cart Summary */}
        <motion.div className="cart-summary">
          <h3>{t('pages.cart.summary')}</h3>
          <div className="summary-row">
            <span>{t('pages.cart.subtotal').replace('{count}', String(itemCount))}</span>
            <span>₹{subtotal}</span>
          </div>
          {bulkSavings > 0 && (
            <div className="summary-row">
              <span>{t('special.bulkSavings')}</span>
              <span>₹{bulkSavings.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="summary-row">
            <span>{t('pages.cart.deliveryFee')}</span>
            <span>{subtotal >= freeDeliveryThreshold ? 'FREE' : `₹${deliveryFee}`}</span>
          </div>
          <div className="summary-row">
            <span>{t('pages.cart.platformFee')}</span>
            <span>₹{platformFee}</span>
          </div>
          <div className="summary-row total">
            <span>{t('pages.cart.total')}</span>
            <span>₹{total}</span>
          </div>

          {subtotal < freeDeliveryThreshold && (
            <div className="free-delivery-progress">
              <div className="free-delivery-text">
                {t('pages.cart.addForFree').replace('{amount}', String(remainingForFreeDelivery))}
              </div>
              <div className="free-delivery-bar">
                <motion.div
                  className="free-delivery-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${(subtotal / freeDeliveryThreshold) * 100}%` }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                />
              </div>
            </div>
          )}

          <div className="cart-actions">
            <button className="btn-secondary" onClick={() => navigate('/marketplace')}>
              <ArrowLeft size={16} /> {t('pages.cart.continue')}
            </button>
            <button className="btn-primary" onClick={handleCheckout} disabled={items.length === 0}>
              <CheckCircle size={16} /> {t('pages.cart.checkout').replace('{amount}', String(total))}
            </button>
          </div>

          <div className="cart-secure">
            <CheckCircle size={14} />
            <span>{t('pages.cart.secure')}</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}