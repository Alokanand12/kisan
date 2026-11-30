import { motion } from 'framer-motion';
import { MapPin, Truck, Award, Calendar, Package, Star, RotateCcw } from 'lucide-react';
import { useContext } from 'react';
import { WishlistContext } from '../../context/WishlistContext';
import { CartContext } from '../../context/CartContext';
import { NotificationContext } from '../../context/NotificationContext';
import './ProductInfo.css';

const ProductInfo = ({ product, quantity, onQuantityChange }) => {
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { items: cartItems, setItems: setCartItems } = useContext(CartContext);
  const { addNotification } = useContext(NotificationContext);
  const productPrice = product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0;

  const handleAddToCart = () => {
    const alreadyInCart = cartItems.some(item => item.id === product.id);

    if (alreadyInCart) {
      addNotification({
        title: 'Already in Cart',
        message: `${product.name} is already in your cart`,
        type: 'warning',
      });
      return;
    }

    const cartItem = {
      id: product.id,
      name: product.name,
      price: productPrice,
      quantity: quantity,
      farmerName: product.farmerName,
      image: product.image,
      unit: product.unit || 'kg',
      stock: product.quantity ?? product.stock ?? 120,
    };

    setCartItems(prev => [...prev, cartItem]);
    addNotification({
      title: 'Added to Cart',
      message: `${quantity} ${product.unit || 'kg'} of ${product.name} added to cart`,
      type: 'success',
    });
  };

  const handleBuyNow = () => {
    const alreadyInCart = cartItems.some(item => item.id === product.id);

    if (!alreadyInCart) {
      const cartItem = {
        id: product.id,
        name: product.name,
        price: productPrice,
        quantity: quantity,
        farmerName: product.farmerName,
        image: product.image,
        unit: product.unit || 'kg',
        stock: product.quantity ?? product.stock ?? 120,
      };
      setCartItems(prev => [...prev, cartItem]);
    } else {
      setCartItems(prev => prev.map(item =>
        item.id === product.id ? { ...item, quantity: quantity } : item
      ));
    }

    addNotification({
      title: 'Proceeding to Checkout',
      message: `Redirecting to checkout with ${quantity} ${product.unit || 'kg'} of ${product.name}`,
      type: 'success',
    });

    window.location.href = '/checkout';
  };

  const handleToggleWishlist = () => {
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

  const handleContinueShopping = () => {
    window.history.back();
  };

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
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
    if (stock === 0) return { text: 'Out of Stock', class: 'out-of-stock' };
    if (stock < 10) return { text: `Only ${stock} ${product.unit || 'kg'} left`, class: 'low-stock' };
    return { text: `In Stock (${stock} ${product.unit || 'kg'} available)`, class: 'in-stock' };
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
        <span className="product-category">{product.category}</span>
        <h1 className="product-name">{product.name}</h1>
        <div className="product-meta">
          <span className="product-farmer">
            <span className="farmer-label">Sold by:</span>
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
            <span className="discount-badge">{product.discount}% OFF</span>
          </div>
        )}
        <div className="stock-status {stockStatus.class}">
          <span className="stock-indicator" />
          <span>{stockStatus.text}</span>
        </div>
      </div>

      <div className="product-description">
        <h3>Description</h3>
        <p>{product.description || 'Fresh, high-quality produce directly from our farms to your table.'}</p>
      </div>

      <div className="product-highlights">
        <h3>Highlights</h3>
        <div className="highlights-grid">
          <div className="highlight-item">
            <Package size={18} />
            <div>
              <span className="highlight-title">Freshly Harvested</span>
              <span className="highlight-desc">Picked at peak ripeness</span>
            </div>
          </div>
          <div className="highlight-item">
            <Award size={18} />
            <div>
              <span className="highlight-title">Quality Assured</span>
              <span className="highlight-desc">Verified farmer produce</span>
            </div>
          </div>
          <div className="highlight-item">
            <Truck size={18} />
            <div>
              <span className="highlight-title">Fast Delivery</span>
              <span className="highlight-desc">Direct from farm to door</span>
            </div>
          </div>
          <div className="highlight-item">
            <RotateCcw size={18} />
            <div>
              <span className="highlight-title">Easy Returns</span>
              <span className="highlight-desc">Freshness guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      <div className="product-details-grid">
        <div className="detail-item">
          <Calendar size={18} />
          <div>
            <span className="detail-label">Harvest Date</span>
            <span className="detail-value">{formatDate(product.harvestDate)}</span>
          </div>
        </div>
        <div className="detail-item">
          <Award size={18} />
          <div>
            <span className="detail-label">Availability</span>
            <span className="detail-value">{product.availability || 'In Stock'}</span>
          </div>
        </div>
        <div className="detail-item">
          <Package size={18} />
          <div>
            <span className="detail-label">Unit</span>
            <span className="detail-value">{product.unit || 'kg'}</span>
          </div>
        </div>
        <div className="detail-item">
          <Star size={18} />
          <div>
            <span className="detail-label">Status</span>
            <span className="detail-value">{product.status || 'Active'}</span>
          </div>
        </div>
      </div>

      <div className="quantity-section">
        <QuantitySelector
          quantity={quantity}
          maxQuantity={product.quantity || 100}
          pricePerUnit={product.pricePerUnit ?? product.pricePerKg ?? product.price}
          unit={product.unit || 'kg'}
          onChange={onQuantityChange}
        />
      </div>

      <div className="action-buttons">
        <button
          className="btn btn-primary btn-add-cart"
          onClick={handleAddToCart}
          disabled={product.quantity === 0}
        >
          <Package size={18} /> Add to Cart
        </button>
        <button
          className="btn btn-primary btn-buy-now"
          onClick={handleBuyNow}
          disabled={product.quantity === 0}
        >
          <Truck size={18} /> Buy Now
        </button>
        <button
          className="btn btn-secondary btn-wishlist"
          onClick={handleToggleWishlist}
          aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isInWishlist(product.id) ? (
            <Star size={18} className="filled" />
          ) : (
            <Star size={18} />
          )}
          <span className="btn-text">{isInWishlist(product.id) ? 'Saved' : 'Wishlist'}</span>
        </button>
        <button
          className="btn btn-outline btn-continue"
          onClick={handleContinueShopping}
        >
          Continue Shopping
        </button>
      </div>

      <div className="delivery-info">
        <div className="delivery-item">
          <Truck size={16} />
          <span>Free delivery on orders above ₹500</span>
        </div>
        <div className="delivery-item">
          <RotateCcw size={16} />
          <span>7-day easy return policy</span>
        </div>
        <div className="delivery-item">
          <Award size={16} />
          <span>100% freshness guarantee</span>
        </div>
      </div>
    </motion.div>
  );
};

import QuantitySelector from './QuantitySelector';

export default ProductInfo;