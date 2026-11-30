import React from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Heart,
  Tag,
  Leaf,
  Zap,
  TrendingUp,
  TrendingDown,
  Shield,
  Clock,
  ArrowRight,
  Info,
  ExternalLink,
  Minus,
  Plus,
} from 'lucide-react';
import '../../styles/variables.css';

/**
 * SmartRecommendationCard - Displays personalized product recommendations with reasoning
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const SmartRecommendationCard = ({
  recommendation,
  onAddToCart,
  onViewProduct,
  onDismiss,
  showActions = true,
  variant = 'default', // 'default', 'compact', 'carousel'
  index = 0,
}) => {
  const { product, score, reason, type, savings, season, festival, trendRank, matchingCategory } = recommendation;

  // Fallback for missing product data
  const safeProduct = product || {
    name: 'Unknown Product',
    variety: 'N/A',
    category: 'N/A',
    farmerName: 'Unknown Farmer',
    unit: 'kg',
    image: null,
    basePrice: 0,
  };

  const typeConfig = {
    collaborative: { icon: Heart, color: 'var(--color-primary)', label: 'Customers Also Bought', bgColor: 'var(--color-primary-light)' },
    content: { icon: Tag, color: 'var(--color-info)', label: 'Similar Products', bgColor: 'var(--color-info-light)' },
    seasonal: { icon: Leaf, color: 'var(--color-success)', label: 'Seasonal Pick', bgColor: 'var(--color-success-light)' },
    festival: { icon: Zap, color: 'var(--color-warning)', label: 'Festival Special', bgColor: 'var(--color-warning-light)' },
    budget: { icon: Tag, color: 'var(--color-success)', label: 'Budget Friendly', bgColor: 'var(--color-success-light)' },
    'cross-sell': { icon: ShoppingCart, color: 'var(--color-primary)', label: 'Complete Your Cart', bgColor: 'var(--color-primary-light)' },
    personalized: { icon: Heart, color: 'var(--color-secondary)', label: 'For You', bgColor: 'var(--color-secondary-light)' },
    trending: { icon: TrendingUp, color: 'var(--color-warning)', label: 'Trending Now', bgColor: 'var(--color-warning-light)' },
    'new-arrival': { icon: Shield, color: 'var(--color-info)', label: 'New Arrival', bgColor: 'var(--color-info-light)' },
    expansion: { icon: TrendingUp, color: 'var(--color-success)', label: 'Expand Production', bgColor: 'var(--color-success-light)' },
    diversification: { icon: TrendingDown, color: 'var(--color-warning)', label: 'Diversify', bgColor: 'var(--color-warning-light)' },
  };

  const config = typeConfig[type] || { icon: Info, color: 'var(--color-primary)', label: 'Recommended', bgColor: 'var(--color-primary-light)' };
  const TypeIcon = config.icon;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'rising': return <TrendingUp className="smart-recommendation__trend-icon smart-recommendation__trend-icon--up" size={12} />;
      case 'falling': return <TrendingDown className="smart-recommendation__trend-icon smart-recommendation__trend-icon--down" size={12} />;
      default: return <Minus className="smart-recommendation__trend-icon smart-recommendation__trend-icon--stable" size={12} />;
    }
  };

  const getBadgeColor = (type) => {
    const colors = {
      collaborative: 'var(--color-primary)',
      content: 'var(--color-info)',
      seasonal: 'var(--color-success)',
      festival: 'var(--color-warning)',
      budget: 'var(--color-success)',
      'cross-sell': 'var(--color-primary)',
      personalized: 'var(--color-secondary)',
      trending: 'var(--color-warning)',
      'new-arrival': 'var(--color-info)',
      expansion: 'var(--color-success)',
      diversification: 'var(--color-warning)',
    };
    return colors[type] || 'var(--color-primary)';
  };

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className="smart-recommendation smart-recommendation--compact"
        style={{ borderLeftColor: getBadgeColor(type) }}
      >
        <div className="smart-recommendation__image">
          {safeProduct.image ? (
            <img src={safeProduct.image} alt={safeProduct.name} loading="lazy" />
          ) : (
            <div className="smart-recommendation__placeholder">
              <TypeIcon size={24} style={{ color: config.color }} />
            </div>
          )}
          <span className="smart-recommendation__type-badge" style={{ background: config.color }}>
            <TypeIcon size={10} />
          </span>
        </div>
        <div className="smart-recommendation__content">
          <h4 className="smart-recommendation__name">{safeProduct.name}</h4>
          <p className="smart-recommendation__variety">{safeProduct.variety}</p>
          <div className="smart-recommendation__meta">
            <span className="smart-recommendation__price">{formatPrice(safeProduct.basePrice)}/{safeProduct.unit}</span>
            <span className="smart-recommendation__score">{Math.round(score * 100)}% match</span>
          </div>
          <p className="smart-recommendation__reason">{reason}</p>
          {showActions && onAddToCart && (
            <button
              className="smart-recommendation__add-btn"
              onClick={(e) => { e.stopPropagation(); onAddToCart(safeProduct); }}
            >
              Add to Cart
            </button>
          )}
        </div>
        <span className="smart-recommendation__demo-badge">Simulated Demo Prediction</span>
      </motion.div>
    );
  }

  if (variant === 'carousel') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08 }}
        className="smart-recommendation smart-recommendation--carousel"
        style={{ borderTopColor: getBadgeColor(type) }}
      >
        <div className="smart-recommendation__carousel-badge" style={{ background: config.color }}>
          <TypeIcon size={12} />
          {config.label}
          {trendRank && <span className="smart-recommendation__rank">#{trendRank}</span>}
        </div>

        <div className="smart-recommendation__image">
          {safeProduct.image ? (
            <img src={safeProduct.image} alt={safeProduct.name} loading="lazy" />
          ) : (
            <div className="smart-recommendation__placeholder">
              <TypeIcon size={32} style={{ color: config.color }} />
            </div>
          )}
        </div>

        <div className="smart-recommendation__content">
          <h4 className="smart-recommendation__name">{safeProduct.name}</h4>
          <p className="smart-recommendation__variety">{safeProduct.variety}</p>

          <div className="smart-recommendation__price-row">
            <span className="smart-recommendation__price">{formatPrice(safeProduct.basePrice)}</span>
            <span className="smart-recommendation__unit">/{safeProduct.unit}</span>
          </div>

          <div className="smart-recommendation__meta">
            <span className="smart-recommendation__category">{safeProduct.category}</span>
            <span className="smart-recommendation__score">{Math.round(score * 100)}% match</span>
          </div>

          <p className="smart-recommendation__reason">{reason}</p>

          {savings && (
            <div className="smart-recommendation__savings">
              <Tag size={12} /> Save {savings}%
            </div>
          )}

          {season && (
            <div className="smart-recommendation__season">
              <Leaf size={12} /> {season}
            </div>
          )}

          {festival && (
            <div className="smart-recommendation__festival">
              <Zap size={12} /> {festival} Special
            </div>
          )}

          {matchingCategory && (
            <div className="smart-recommendation__match">
              <Plus size={12} /> Pairs with {matchingCategory}
            </div>
          )}
        </div>

        {showActions && (
          <div className="smart-recommendation__actions">
            <button
              className="smart-recommendation__btn smart-recommendation__btn--primary"
              onClick={() => onAddToCart?.(product)}
            >
              <ShoppingCart size={14} /> Add to Cart
            </button>
            <button
              className="smart-recommendation__btn smart-recommendation__btn--secondary"
              onClick={() => onViewProduct?.(product)}
            >
              <ExternalLink size={14} /> View Details
            </button>
          </div>
        )}

        {onDismiss && (
          <button
            className="smart-recommendation__dismiss"
            onClick={() => onDismiss(product.id)}
            aria-label="Dismiss recommendation"
          >
            ×
          </button>
        )}

        <span className="smart-recommendation__demo-badge">Simulated Demo Prediction</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="smart-recommendation"
      style={{ borderLeftColor: getBadgeColor(type), background: config.bgColor }}
    >
      <div className="smart-recommendation__header">
        <div className="smart-recommendation__type" style={{ background: config.color }}>
          <TypeIcon size={16} />
          {config.label}
          {trendRank && <span className="smart-recommendation__rank">#{trendRank}</span>}
        </div>
        {onDismiss && (
          <button
            className="smart-recommendation__dismiss"
            onClick={() => onDismiss(safeProduct.id)}
            aria-label="Dismiss recommendation"
          >
            ×
          </button>
        )}
      </div>

      <div className="smart-recommendation__body">
        <div className="smart-recommendation__image">
          {safeProduct.image ? (
            <img src={safeProduct.image} alt={safeProduct.name} loading="lazy" />
          ) : (
            <div className="smart-recommendation__placeholder">
              <TypeIcon size={40} style={{ color: config.color }} />
            </div>
          )}
        </div>

        <div className="smart-recommendation__info">
          <h3 className="smart-recommendation__name">{safeProduct.name}</h3>
          <p className="smart-recommendation__variety">{safeProduct.variety}</p>

          <div className="smart-recommendation__price-row">
            <span className="smart-recommendation__price">{formatPrice(safeProduct.basePrice)}</span>
            <span className="smart-recommendation__unit">/{safeProduct.unit}</span>
          </div>

          <div className="smart-recommendation__tags">
            <span className="smart-recommendation__category">{safeProduct.category}</span>
            <span className="smart-recommendation__farmer">by {safeProduct.farmerName}</span>
            <span className="smart-recommendation__location">{safeProduct.location}</span>
          </div>

          <div className="smart-recommendation__reason-box">
            <Info className="smart-recommendation__reason-icon" size={14} style={{ color: config.color }} />
            <p className="smart-recommendation__reason-text">{reason}</p>
          </div>

          <div className="smart-recommendation__highlights">
            {savings && (
              <span className="smart-recommendation__highlight smart-recommendation__highlight--savings">
                <Tag size={12} /> Save {savings}%
              </span>
            )}
            {season && (
              <span className="smart-recommendation__highlight smart-recommendation__highlight--season">
                <Leaf size={12} /> {season}
              </span>
            )}
            {festival && (
              <span className="smart-recommendation__highlight smart-recommendation__highlight--festival">
                <Zap size={12} /> {festival}
              </span>
            )}
            {matchingCategory && (
              <span className="smart-recommendation__highlight smart-recommendation__highlight--match">
                <Plus size={12} /> {matchingCategory}
              </span>
            )}
            {product.rating && (
              <span className="smart-recommendation__highlight smart-recommendation__highlight--rating">
                <Shield size={12} /> {product.rating}/5 ({product.reviewCount || 0} reviews)
              </span>
            )}
          </div>
        </div>
      </div>

      {showActions && (
        <div className="smart-recommendation__actions">
          <button
            className="smart-recommendation__btn smart-recommendation__btn--primary"
            onClick={() => onAddToCart?.(safeProduct)}
            style={{ background: config.color, borderColor: config.color }}
          >
            <ShoppingCart size={16} /> Add to Cart
          </button>
          <button
            className="smart-recommendation__btn smart-recommendation__btn--secondary"
            onClick={() => onViewProduct?.(safeProduct)}
          >
            <ExternalLink size={16} /> View Details
          </button>
        </div>
      )}

      <div className="smart-recommendation__footer">
        <span className="smart-recommendation__demo-badge">
          <span className="smart-recommendation__demo-dot" /> Simulated Demo Prediction
        </span>
        <span className="smart-recommendation__confidence">Confidence: {Math.round(score * 100)}%</span>
      </div>
    </motion.div>
  );
};

export default SmartRecommendationCard;