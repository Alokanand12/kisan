import { motion } from 'framer-motion';
import { useTranslation } from '../../hooks/useTranslation';
import GlassProductCard from '../product/GlassProductCard';

export function ProductDiscoverySection({
  title,
  products,
  onProductClick,
  showViewAll = true,
  onViewAll,
  className = '',
  inWishlist,
  onToggleWishlist,
  onAddToCart
}) {
  const { t } = useTranslation('marketplace');

  if (!products || products.length === 0) {
    return null;
  }

  const handleProductClick = (product) => {
    onProductClick?.(product);
  };

  const handleViewAll = () => {
    onViewAll?.(title);
  };

  const handleToggleWishlist = (product) => {
    if (onToggleWishlist) {
      onToggleWishlist(product);
    }
  };

  const handleAddToCart = (product) => {
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  return (
    <section className={`product-discovery-section ${className}`}>
      <div className="section-header">
        <h2>{title}</h2>
        {showViewAll && products.length > 8 && (
          <button className="view-all-btn" onClick={handleViewAll}>
            {t('viewAll')}
          </button>
        )}
      </div>

      <motion.div
        className="discovery-products-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {products.slice(0, 8).map((product, index) => (
          <motion.div
            key={`${product.id || product.name}-${index}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="product-item"
          >
            <GlassProductCard
              product={product}
              inWishlist={inWishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onSelect={handleProductClick}
            />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
