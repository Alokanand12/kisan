import { motion } from 'framer-motion';
import { Heart, ShoppingCartPlus } from 'lucide-react';
import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ProductContext } from '../../context/ProductContext';
import { CartContext } from '../../context/CartContext';
import { WishlistContext } from '../../context/WishlistContext';
import { NotificationContext } from '../../context/NotificationContext';
import { useLanguage } from '../../context/LanguageContext';
import { applyProductImageFallback, getProductImageSource } from '../../utils/productImageFallback';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import './SimilarProducts.css';

const SimilarProducts = ({ currentProduct, maxProducts = 4 }) => {
  const { t } = useLanguage();
  const { products } = useContext(ProductContext);
  const { items: cartItems, setItems: setCartItems } = useContext(CartContext);
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { addNotification } = useContext(NotificationContext);
  const categoryKeys = {
    Vegetables: 'register.categories.vegetables',
    Fruits: 'register.categories.fruits',
    Grains: 'register.categories.grains',
    Pulses: 'register.categories.pulses',
    Spices: 'register.categories.spices',
    'Dairy Products': 'register.categories.dairy',
  };

  const similarProducts = products
    .filter(p =>
      p.id !== currentProduct.id &&
      p.category === currentProduct.category &&
      isMarketplaceProductVisible(p) &&
      p.availability !== 'Out of Stock (Demo)'
    )
    .slice(0, maxProducts);

  if (similarProducts.length === 0) return null;

  const handleAddToCart = (product) => {
    const alreadyInCart = cartItems.some(item => item.id === product.id);

    if (alreadyInCart) {
      addNotification({
        title: t('pages.product.alreadyInCart'),
        message: t('pages.product.alreadyInCartMessage').replace('{product}', product.name),
        type: 'warning',
      });
      return;
    }

    const cartItem = {
      id: product.id,
      name: product.name,
      price: product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0,
      quantity: 1,
      farmerName: product.farmerName,
      image: product.image,
      unit: product.unit || 'kg',
      stock: product.quantity ?? product.stock ?? 120,
    };

    setCartItems(prev => [...prev, cartItem]);
    addNotification({
      title: t('pages.product.addedCart'),
      message: t('pages.product.addedCartProduct').replace('{product}', product.name),
      type: 'success',
    });
  };

  const handleToggleWishlist = (product) => {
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

  return (
    <motion.section
      className="similar-products"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="similar-header">
        <h2>{t('pages.product.similarProducts')}</h2>
      </div>

      <div className="similar-grid">
        {similarProducts.map((product, index) => (
          <motion.article
            key={product.id}
            className="similar-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={`/product/${product.id}`} className="similar-link">
              <div className="similar-image-wrapper">
                <img
                  src={getProductImageSource(product.category, product.name, product.image)}
                  alt={product.name}
                  className="similar-image"
                  loading="lazy"
                  onError={(event) => applyProductImageFallback(event, product.category, product.name)}
                />
                <button
                  className="similar-wishlist"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleToggleWishlist(product);
                  }}
                  aria-label={isInWishlist(product.id) ? t('pages.product.removeWishlist') : t('pages.product.addWishlist')}
                >
                  {isInWishlist(product.id) ? (
                    <Heart size={18} className="filled" />
                  ) : (
                    <Heart size={18} />
                  )}
                </button>
              </div>

              <div className="similar-info">
                <span className="similar-category">{t(categoryKeys[product.category] || '', product.category)}</span>
                <h3 className="similar-name">{product.name}</h3>
                <p className="similar-farmer">
                  <span className="farmer-icon" />
                  {product.farmerName}
                </p>
                <div className="similar-footer">
                  <span className="similar-price">
                    ₹{product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0}/{product.unit || 'kg'}
                  </span>
                  <span className="similar-location">{product.location}</span>
                </div>
              </div>
            </Link>

            <button
              className="similar-cart-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart(product);
              }}
            >
              <ShoppingCartPlus size={16} /> {t('pages.product.addToCart')}
            </button>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
};

export default SimilarProducts;