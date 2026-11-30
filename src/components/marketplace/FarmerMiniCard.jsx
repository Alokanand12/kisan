import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

export function FarmerMiniCard({ farmer, products, onLocationMatch }) {
  const { t } = useTranslation('marketplace');

  const averageRating = farmer.rating || 4.5;
  const reviewCount = farmer.reviewCount || 0;
  const totalProducts = products?.length || 0;

  const handleLocationMatch = () => {
    if (onLocationMatch && farmer.location) {
      onLocationMatch(farmer.location);
    }
  };

  return (
    <div className="farmer-mini-card">
      <div className="farmer-header">
        <div className="farmer-avatar">
          {farmer.name?.charAt(0)}
        </div>
        <div className="farmer-info">
          <h4>{farmer.name}</h4>
          <p className="farmer-location">
            {farmer.village}, {farmer.location}
          </p>
          <div className="farmer-rating">
            <Star size={16} className="star-filled" />
            <span>{averageRating.toFixed(1)}</span>
            <span className="review-count">({reviewCount})</span>
          </div>
        </div>
        <button className="location-match-btn" onClick={handleLocationMatch}>
          {t('fromLocation', { location: farmer.location })}
        </button>
      </div>

      <div className="farmer-stats">
        <span className="products-count">
          {t('productsAvailable', { count: totalProducts })}
        </span>
      </div>
    </div>
  );
}