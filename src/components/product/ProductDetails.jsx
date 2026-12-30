import { motion } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect, useContext } from 'react';
import { ChevronLeft, Home, Package, AlertCircle } from 'lucide-react';
import { ProductContext } from '../../context/ProductContext';
import { useAuth } from '../../context/AuthContext';
import { NotificationContext } from '../../context/NotificationContext';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import ProductGallery from './ProductGallery';
import ProductInfo from './ProductInfo';
import FarmerInfoCard from './FarmerInfoCard';
import SimilarProducts from './SimilarProducts';
import RecentlyViewed, { addToRecentlyViewed } from './RecentlyViewed';
import ReviewSection from './ReviewSection';
import TraceabilityCard from './TraceabilityCard';
import PriceBreakdownCard from './PriceBreakdownCard';
import { useLanguage } from '../../context/LanguageContext';
import { getProductImageSource } from '../../utils/productImageFallback';
import './ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useContext(ProductContext);
  const { user } = useAuth();
  const { addNotification } = useContext(NotificationContext);
  const { t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) {
      setError(t('pages.product.noProductId'));
      setLoading(false);
      return;
    }

    const foundProduct = products.find(p => p.id === id && isMarketplaceProductVisible(p));

    if (!foundProduct) {
      setProduct(null);
      setError(t('pages.product.unavailable'));
      setLoading(false);
      return;
    }

    setProduct(foundProduct);
    setQuantity(Math.max(1, Number(foundProduct.minimumOrderQuantity ?? foundProduct.minOrderQuantity) || 1));
    setLoading(false);

    // Add to recently viewed
    addToRecentlyViewed(id, user);
  }, [id, products, user, t]);

  const handleQuantityChange = (newQuantity) => {
    const minimum = Math.max(1, Number(product?.minimumOrderQuantity ?? product?.minOrderQuantity) || 1);
    if (product && newQuantity > product.quantity) {
      addNotification({
        title: t('pages.product.stockLimit'),
        message: t('pages.product.stockLimitMessage')
          .replace('{count}', String(product.quantity))
          .replace('{unit}', product.unit || 'kg'),
        type: 'warning',
      });
      return;
    }
    setQuantity(Math.max(minimum, newQuantity));
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <motion.div className="product-details-page loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="loading-skeleton">
          <div className="skeleton-breadcrumb" />
          <div className="skeleton-layout">
            <div className="skeleton-gallery" />
            <div className="skeleton-info">
              <div className="skeleton-line long" />
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
              <div className="skeleton-price" />
              <div className="skeleton-buttons">
                <div className="skeleton-btn" />
                <div className="skeleton-btn" />
                <div className="skeleton-btn" />
                <div className="skeleton-btn" />
              </div>
            </div>
          </div>
          <div className="skeleton-section" />
          <div className="skeleton-section" />
        </div>
      </motion.div>
    );
  }

  if (error || !product) {
    return (
      <motion.div
        className="product-details-page error"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="error-container">
          <div className="error-icon">
            <AlertCircle size={64} />
          </div>
          <h1>{t('pages.product.productNotFound')}</h1>
          <p className="error-message">{error || t('pages.product.notExist')}</p>
          <div className="error-actions">
            <button className="btn btn-primary" onClick={handleBack}>
              <ChevronLeft size={18} /> {t('pages.product.goBack')}
            </button>
            <Link to="/marketplace" className="btn btn-secondary">
              <Package size={18} /> {t('pages.product.browseMarketplace')}
            </Link>
            <Link to="/" className="btn btn-outline">
              <Home size={18} /> {t('pages.product.goHome')}
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="product-details-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="product-container">
        <Breadcrumb product={product} onBack={handleBack} />

        <div className="product-main">
          <div className="product-gallery-column">
            <ProductGallery
              images={[getProductImageSource(product.category, product.name, product.image)]}
              category={product.category}
              name={product.name}
            />
          </div>

          <div className="product-info-column">
            <ProductInfo
              product={product}
              quantity={quantity}
              onQuantityChange={handleQuantityChange}
            />
            <TraceabilityCard product={product} />
          </div>
        </div>

        <PriceBreakdownCard product={product} />

        <FarmerInfoCard
          farmerName={product.farmerName}
          location={product.location}
        />

        <div className="additional-sections">
          <SimilarProducts currentProduct={product} maxProducts={4} />
          <RecentlyViewed currentProductId={product.id} />
          <ReviewSection
            product={product}
            farmerName={product.farmerName}
            farmerLocation={product.location}
            productCount={products.filter(p => p.farmerName === product.farmerName).length}
          />
        </div>
      </div>
    </motion.div>
  );
};

const Breadcrumb = ({ product, onBack }) => {
  const { t } = useLanguage();
  const categoryKeys = {
    Vegetables: 'register.categories.vegetables',
    Fruits: 'register.categories.fruits',
    Grains: 'register.categories.grains',
    Pulses: 'register.categories.pulses',
    Spices: 'register.categories.spices',
    'Dairy Products': 'register.categories.dairy',
  };
  const categoryLabel = t(categoryKeys[product.category] || '', product.category);
  return (
    <nav className="breadcrumb" aria-label={t('pages.product.breadcrumb')}>
      <button className="breadcrumb-back" onClick={onBack} aria-label={t('pages.product.goBack')}>
        <ChevronLeft size={18} />
      </button>
      <ol className="breadcrumb-list">
        <li>
          <Link to="/" className="breadcrumb-item">
            <Home size={16} /> {t('common.home')}
          </Link>
        </li>
        <li className="breadcrumb-separator">/</li>
        <li>
          <Link to="/marketplace" className="breadcrumb-item">
            <Package size={16} /> {t('common.marketplace')}
          </Link>
        </li>
        <li className="breadcrumb-separator">/</li>
        <li>
          <Link to={`/marketplace?category=${encodeURIComponent(product.category)}`} className="breadcrumb-item">
            {categoryLabel}
          </Link>
        </li>
        <li className="breadcrumb-separator">/</li>
        <li>
          <span className="breadcrumb-item current" aria-current="page">
            {product.name}
          </span>
        </li>
      </ol>
    </nav>
  );
};

export default ProductDetails;