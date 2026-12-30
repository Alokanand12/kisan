import { motion } from 'framer-motion';
import { useContext } from 'react';
import { Star, Award, Users, Truck, RotateCcw, CheckCircle, MapPin } from 'lucide-react';
import { ReviewContext } from '../../context/ReviewContext';
import { useLanguage } from '../../context/LanguageContext';
import RatingStars from './RatingStars';
import './FarmerRating.css';

const FarmerRating = ({ farmerName, farmerLocation, productCount = 0 }) => {
  const { t } = useLanguage();
  const { getFarmerAverageRating, getFarmerReviews } = useContext(ReviewContext);
  const farmerReviews = getFarmerReviews(farmerName);
  const { average, count } = getFarmerAverageRating(farmerName);

  const getRatingDistribution = (reviews) => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      if (dist[r.rating] !== undefined) {
        dist[r.rating]++;
      }
    });
    return dist;
  };

  const ratingDistribution = getRatingDistribution(farmerReviews);

  const totalRatings = Object.values(ratingDistribution).reduce((a, b) => a + b, 0);

  if (totalRatings === 0) {
    return (
      <motion.div className="farmer-rating no-ratings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="farmer-rating-header">
          <div className="farmer-avatar-large">
            {farmerName?.charAt(0).toUpperCase() || 'F'}
          </div>
          <div className="farmer-info">
            <h3 className="farmer-name">{farmerName}</h3>
            <div className="farmer-location">
              <MapPin size={14} /> {farmerLocation}
            </div>
          </div>
        </div>
        <div className="no-ratings-message">
          <Star size={32} className="star-icon" />
          <p>No ratings yet for this farmer</p>
          <span className="products-count">{productCount} product{productCount !== 1 ? 's' : ''} listed</span>
        </div>
      </motion.div>
    );
  }

  const stars = [5, 4, 3, 2, 1];

  return (
    <motion.div className="farmer-rating" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {/* Farmer Header */}
      <div className="farmer-rating-header">
        <div className="farmer-avatar-large">
          {farmerName?.charAt(0).toUpperCase() || 'F'}
        </div>
        <div className="farmer-info">
          <h3 className="farmer-name">{farmerName}</h3>
          <div className="farmer-location">
            <MapPin size={14} /> {farmerLocation}
          </div>
          <div className="farmer-stats">
            <span className="stat">
              <Users size={14} /> {count} review{count !== 1 ? 's' : ''}
            </span>
            <span className="stat">
              <Award size={14} /> {productCount} product{productCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Overall Rating */}
      <div className="overall-rating">
        <div className="rating-summary">
          <div className="average-score">
            <span className="average-number">{average.toFixed(1)}</span>
            <RatingStars rating={average} size={24} maxRating={5} />
            <span className="total-reviews">based on {count} review{count !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Rating Distribution Bars */}
        <div className="rating-distribution" role="img" aria-label="Rating distribution">
          {stars.map(star => {
            const percentage = totalRatings > 0 ? (ratingDistribution[star] / totalRatings) * 100 : 0;
            return (
              <div key={star} className="distribution-row">
                <span className="star-label">{star} star{star !== 1 ? 's' : ''}</span>
                <div className="distribution-bar-container">
                  <div
                    className="distribution-bar"
                    style={{ width: `${percentage}%` }}
                    role="progressbar"
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${star} star: ${ratingDistribution[star]} reviews`}
                  />
                </div>
                <span className="star-count">{ratingDistribution[star]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="trust-indicators">
        <div className="trust-item">
          <CheckCircle size={18} className="trust-icon" />
          <div>
            <span className="trust-label">{t('pages.product.verifiedFarmer')}</span>
            <span className="trust-desc">{t('pages.product.identityVerified')}</span>
          </div>
        </div>
        <div className="trust-item">
          <Truck size={18} className="trust-icon" />
          <div>
            <span className="trust-label">{t('pages.product.fastShipping')}</span>
            <span className="trust-desc">{t('pages.product.ships24')}</span>
          </div>
        </div>
        <div className="trust-item">
          <RotateCcw size={18} className="trust-icon" />
          <div>
            <span className="trust-label">{t('pages.product.easyReturns')}</span>
            <span className="trust-desc">{t('pages.product.returnPolicy')}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FarmerRating;