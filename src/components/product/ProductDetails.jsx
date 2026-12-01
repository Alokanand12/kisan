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
import './ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useContext(ProductContext);
  const { user } = useAuth();
  const { addNotification } = useContext(NotificationContext);
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) {
      setError('No product ID provided');
      setLoading(false);
      return;
    }

    const foundProduct = products.find(p => p.id === id && isMarketplaceProductVisible(p));

    if (!foundProduct) {
      setProduct(null);
      setError('This product is not available in the marketplace.');
      setLoading(false);
      return;
    }

    setProduct(foundProduct);
    setQuantity(Math.max(1, Number(foundProduct.minimumOrderQuantity ?? foundProduct.minOrderQuantity) || 1));
    setLoading(false);

    // Add to recently viewed
    addToRecentlyViewed(id, user);
  }, [id, products, user]);

  const handleQuantityChange = (newQuantity) => {
    const minimum = Math.max(1, Number(product?.minimumOrderQuantity ?? product?.minOrderQuantity) || 1);
    if (product && newQuantity > product.quantity) {
      addNotification({
        title: 'Stock Limit Reached',
        message: `Only ${product.quantity} ${product.unit || 'kg'} available in stock`,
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
          <h1>Product Not Found</h1>
          <p className="error-message">{error || 'The product you are looking for does not exist.'}</p>
          <div className="error-actions">
            <button className="btn btn-primary" onClick={handleBack}>
              <ChevronLeft size={18} /> Go Back
            </button>
            <Link to="/marketplace" className="btn btn-secondary">
              <Package size={18} /> Browse Marketplace
            </Link>
            <Link to="/" className="btn btn-outline">
              <Home size={18} /> Go Home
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
              images={[product.image]}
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
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <button className="breadcrumb-back" onClick={onBack} aria-label="Go back">
        <ChevronLeft size={18} />
      </button>
      <ol className="breadcrumb-list">
        <li>
          <Link to="/" className="breadcrumb-item">
            <Home size={16} /> Home
          </Link>
        </li>
        <li className="breadcrumb-separator">/</li>
        <li>
          <Link to="/marketplace" className="breadcrumb-item">
            <Package size={16} /> Marketplace
          </Link>
        </li>
        <li className="breadcrumb-separator">/</li>
        <li>
          <Link to={`/marketplace?category=${encodeURIComponent(product.category)}`} className="breadcrumb-item">
            {product.category}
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