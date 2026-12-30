import { motion } from 'framer-motion';
import { MapPin, Truck, Award, Calendar, Package, Star, RotateCcw } from 'lucide-react';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { WishlistContext } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { NotificationContext } from '../../context/NotificationContext';
import { useLanguage } from '../../context/LanguageContext';
import { DEMO_BULK_PRICE_TIERS } from '../../utils/bulkPricing';
import './ProductInfo.css';

const ProductInfo = ({ product, quantity, onQuantityChange }) => {
  const { t, formatDate: formatLocaleDate } = useLanguage();
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { items: cartItems, addToCart, updateQuantity } = useCart();
  const { addNotification } = useContext(NotificationContext);
  const navigate = useNavigate();
  const productPrice = product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0;
  const categoryKeys = {
    Vegetables: 'register.categories.vegetables',
    Fruits: 'register.categories.fruits',
    Grains: 'register.categories.grains',
    Pulses: 'register.categories.pulses',
    Spices: 'register.categories.spices',
    'Dairy Products': 'register.categories.dairy',
  };
  const categoryLabel = t(categoryKeys[product.category] || '', product.category);

  const handleAddToCart = () => {
    if (!addToCart(product, quantity, { applyBulkPricing: true })) {
      addNotification({
        title: t('pages.product.unableCart'),
        message: t('pages.product.checkStock').replace('{product}', product.name),
        type: 'warning',
      });
      return;
    }

    addNotification({
      title: t('pages.product.addedCart'),
      message: t('pages.product.addedCartMessage').replace('{quantity}', String(quantity)).replace('{unit}', product.unit || 'kg').replace('{product}', product.name),
      type: 'success',
    });
  };

  const handleBuyNow = () => {
    const alreadyInCart = cartItems.some(item => item.id === product.id);
    const success = alreadyInCart
      ? updateQuantity(product.id, quantity)
      : addToCart(product, quantity, { applyBulkPricing: true });

    if (!success) {
      addNotification({
        title: t('pages.product.unableContinue'),
        message: t('pages.product.checkStock').replace('{product}', product.name),
        type: 'warning',
      });
      return;
    }

    addNotification({
      title: t('pages.product.proceeding'),
      message: t('pages.product.redirectMessage').replace('{quantity}', String(quantity)).replace('{unit}', product.unit || 'kg').replace('{product}', product.name),
      type: 'success',
    });

    navigate('/checkout');
  };

  const handleToggleWishlist = () => {
    const alreadyInWishlist = isInWishlist(product.id);

    if (alreadyInWishlist) {
      addNotification({
        title: t('pages.product.removedWishlist'),
        message: t('pages.product.removedMessage').replace('{product}', product.name),
        type: 'info',
      });
    } else {
      addNotification({
        title: t('pages.product.addedWishlist'),
        message: t('pages.product.addedMessage').replace('{product}', product.name),
        type: 'success',
      });
    }

    toggleWishlist(product);
  };

  const handleContinueShopping = () => {
    window.history.back();
  };

  const formatDate = (dateStr) => {
    try {
      return formatLocaleDate(dateStr, {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const getStockStatus = () => {
    const stock = product.quantity || 0;
    if (stock === 0) return { text: t('pages.product.outOfStock'), class: 'out-of-stock' };
    if (stock < 10) return { text: t('pages.product.onlyLeft').replace('{count}', String(stock)).replace('{unit}', product.unit || 'kg'), class: 'low-stock' };
    return { text: t('pages.product.inStockAvailable').replace('{count}', String(stock)).replace('{unit}', product.unit || 'kg'), class: 'in-stock' };
  };

  const stockStatus = getStockStatus();

  return (
    <motion.div
      className="product-info"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="product-header">
        <span className="product-category">{categoryLabel}</span>
        <h1 className="product-name">{product.name}</h1>
        <div className="product-meta">
          <span className="product-farmer">
            <span className="farmer-label">{t('pages.product.soldBy')}</span>
            <span className="farmer-name">{product.farmerName}</span>
          </span>
          <span className="product-location">
            <MapPin size={14} />
            {product.location}
          </span>
        </div>
      </div>

      <div className="product-pricing">
        <div className="price-row">
          <span className="current-price">₹{productPrice}</span>
          <span className="price-unit">/{product.unit || 'kg'}</span>
        </div>
        {product.discount && product.discount > 0 && (
          <div className="discount-row">
            <span className="original-price">₹{Math.round(productPrice * (100 / (100 - product.discount)))}</span>
            <span className="discount-badge">{product.discount}% {t('pages.product.off')}</span>
          </div>
        )}
        <div className="stock-status {stockStatus.class}">
          <span className="stock-indicator" />
          <span>{stockStatus.text}</span>
        </div>
      </div>

      <div className="product-description">
        <h3>{t('pages.product.description')}</h3>
        <p>{product.description || t('pages.product.descriptionFallback')}</p>
      </div>

      <div className="product-highlights">
        <h3>{t('pages.product.highlights')}</h3>
        <div className="highlights-grid">
          <div className="highlight-item">
            <Package size={18} />
            <div>
              <span className="highlight-title">{t('pages.product.freshlyHarvested')}</span>
              <span className="highlight-desc">{t('pages.product.pickedRipe')}</span>
            </div>
          </div>
          <div className="highlight-item">
            <Award size={18} />
            <div>
              <span className="highlight-title">{t('pages.product.qualityAssured')}</span>
              <span className="highlight-desc">{t('pages.product.verifiedProduce')}</span>
            </div>
          </div>
          <div className="highlight-item">
            <Truck size={18} />
            <div>
              <span className="highlight-title">{t('pages.product.fastDelivery')}</span>
              <span className="highlight-desc">{t('pages.product.directFarm')}</span>
            </div>
          </div>
          <div className="highlight-item">
            <RotateCcw size={18} />
            <div>
              <span className="highlight-title">{t('pages.product.easyReturns')}</span>
              <span className="highlight-desc">{t('pages.product.freshnessGuaranteed')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="product-details-grid">
        <div className="detail-item">
          <Calendar size={18} />
          <div>
            <span className="detail-label">{t('pages.product.harvestDate')}</span>
            <span className="detail-value">{formatDate(product.harvestDate)}</span>
          </div>
        </div>
        <div className="detail-item">
          <Award size={18} />
          <div>
            <span className="detail-label">{t('pages.product.availability')}</span>
            <span className="detail-value">{product.availability || t('pages.product.inStock')}</span>
          </div>
        </div>
        <div className="detail-item">
          <Package size={18} />
          <div>
            <span className="detail-label">{t('pages.product.unit')}</span>
            <span className="detail-value">{product.unit || 'kg'}</span>
          </div>
        </div>
        <div className="detail-item">
          <Star size={18} />
          <div>
            <span className="detail-label">{t('pages.product.status')}</span>
            <span className="detail-value">{product.status === 'Active' ? t('common.active') : product.status || t('common.active')}</span>
          </div>

          <div className="product-bulk-tiers">
            <strong>{t('pages.product.bulkTiers')}:</strong>{' '}
            {(product.bulkPriceTiers || DEMO_BULK_PRICE_TIERS).map((tier, index) => (
              <span key={tier.minQuantity ?? tier.quantity}>
                {index > 0 ? ' · ' : ''}{tier.minQuantity ?? tier.quantity}+ {t('pages.product.savePercent').replace('{percent}', String(tier.discountPercent ?? tier.discount))}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="quantity-section">
        <QuantitySelector
          quantity={quantity}
          minQuantity={product.minimumOrderQuantity ?? product.minOrderQuantity ?? 1}
          maxQuantity={product.quantity || 100}
          pricePerUnit={product.pricePerUnit ?? product.pricePerKg ?? product.price}
          unit={product.unit || 'kg'}
          onQuantityChange={onQuantityChange}
        />
      </div>

      <div className="action-buttons">
        <button
          className="btn btn-primary btn-add-cart"
          onClick={handleAddToCart}
          disabled={product.quantity === 0}
        >
          <Package size={18} /> {t('pages.product.addToCart')}
        </button>
        <button
          className="btn btn-primary btn-buy-now"
          onClick={handleBuyNow}
          disabled={product.quantity === 0}
        >
          <Truck size={18} /> {t('pages.product.buyNow')}
        </button>
        <button
          className="btn btn-secondary btn-wishlist"
          onClick={handleToggleWishlist}
          aria-label={isInWishlist(product.id) ? t('pages.product.removeWishlist') : t('pages.product.addWishlist')}
        >
          {isInWishlist(product.id) ? (
            <Star size={18} className="filled" />
          ) : (
            <Star size={18} />
          )}
          <span className="btn-text">{isInWishlist(product.id) ? t('pages.product.saved') : t('pages.product.wishlist')}</span>
        </button>
        <button
          className="btn btn-outline btn-continue"
          onClick={handleContinueShopping}
        >
          {t('pages.product.continueShopping')}
        </button>
      </div>

      <div className="delivery-info">
        <div className="delivery-item">
          <Truck size={16} />
          <span>{t('pages.product.freeDelivery')}</span>
        </div>
        <div className="delivery-item">
          <RotateCcw size={16} />
          <span>{t('pages.product.returnPolicy')}</span>
        </div>
        <div className="delivery-item">
          <Award size={16} />
          <span>{t('pages.product.freshnessGuarantee')}</span>
        </div>
      </div>
    </motion.div>
  );
};

import QuantitySelector from './QuantitySelector';

export default ProductInfo;