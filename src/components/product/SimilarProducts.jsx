import { motion } from 'framer-motion';
import { Heart, ShoppingCartPlus } from 'lucide-react';
import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ProductContext } from '../../context/ProductContext';
import { CartContext } from '../../context/CartContext';
import { WishlistContext } from '../../context/WishlistContext';
import { NotificationContext } from '../../context/NotificationContext';
import { applyProductImageFallback } from '../../utils/productImageFallback';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import './SimilarProducts.css';

const SimilarProducts = ({ currentProduct, maxProducts = 4 }) => {
  const { products } = useContext(ProductContext);
  const { items: cartItems, setItems: setCartItems } = useContext(CartContext);
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { addNotification } = useContext(NotificationContext);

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
        title: 'Already in Cart',
        message: `${product.name} is already in your cart`,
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

  return (
    <motion.section
      className="similar-products"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="similar-header">
        <h2>Similar Products</h2>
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
                  src={product.image}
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
                  aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  {isInWishlist(product.id) ? (
                    <Heart size={18} className="filled" />
                  ) : (
                    <Heart size={18} />
                  )}
                </button>
              </div>

              <div className="similar-info">
                <span className="similar-category">{product.category}</span>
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
              <ShoppingCartPlus size={16} /> Add to Cart
            </button>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
};

export default SimilarProducts;