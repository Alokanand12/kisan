import { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ReviewContext } from '../../context/ReviewContext';
import RatingStars from './RatingStars';
import ReviewForm from './ReviewForm';
import ReviewList from './ReviewList';
import FarmerRating from './FarmerRating';
import './ReviewSection.css';

const ReviewSection = ({ product, farmerName, farmerLocation, productCount }) => {
  const { user } = useContext(AuthContext);
  const { getAverageRating, getRatingDistribution, getProductReviews } = useContext(ReviewContext);

  const { average, count } = getAverageRating(product.id);
  const ratingDistribution = getRatingDistribution(product.id);
  const reviews = getProductReviews(product.id);

  const [activeTab, setActiveTab] = useState('reviews'); // 'reviews' | 'write' | 'farmer'
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [expandedDistribution, setExpandedDistribution] = useState(false);

  const stars = [5, 4, 3, 2, 1];
  const totalRatings = Object.values(ratingDistribution).reduce((a, b) => a + b, 0);

  const handleReviewSubmitted = () => {
    setShowWriteForm(false);
    setActiveTab('reviews');
  };

  return (
    <motion.section
      className="review-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      aria-labelledby="reviews-heading"
    >
      <div className="review-section-container">
        {/* Rating Summary */}
        <div className="rating-summary-section">
          <div className="overall-rating">
            <div className="average-display">
              <span className="average-number">{average.toFixed(1)}</span>
              <div className="average-stars">
                <RatingStars rating={average} size={28} showValue />
              </div>
              <span className="total-count">{count} review{count !== 1 ? 's' : ''}</span>
            </div>

            <div className="rating-breakdown">
              {stars.map(star => {
                const percentage = totalRatings > 0 ? (ratingDistribution[star] / totalRatings) * 100 : 0;
                return (
                  <div key={star} className="breakdown-row">
                    <span className="breakdown-label">{star} star{star !== 1 ? 's' : ''}</span>
                    <div className="breakdown-bar-container">
                      <div
                        className="breakdown-bar"
                        style={{ width: `${percentage}%` }}
                        role="progressbar"
                        aria-valuenow={Math.round(percentage)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      />
                    </div>
                    <span className="breakdown-count">{ratingDistribution[star]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Write Review Button */}
          <div className="write-review-action">
            {user ? (
              <button
                className="btn btn-primary btn-write-review"
                onClick={() => setShowWriteForm(true)}
                aria-expanded={showWriteForm}
                aria-controls="review-form-container"
              >
                <Star size={18} /> Write a Review
              </button>
            ) : (
              <button
                className="btn btn-outline btn-write-review"
                onClick={() => {
                  // Navigate to login or show login modal
                  window.location.href = '/login?redirect=/product/' + product.id;
                }}
              >
                <Star size={18} /> Login to Write a Review
              </button>
            )}
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="review-tabs" role="tablist" aria-label="Review sections">
          <button
            role="tab"
            aria-selected={activeTab === 'reviews'}
            aria-controls="reviews-panel"
            id="reviews-tab"
            className={`review-tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => { setActiveTab('reviews'); setShowWriteForm(false); }}
          >
            <MessageSquare size={18} />
            <span>Reviews</span>
            <span className="tab-count">{count}</span>
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'farmer'}
            aria-controls="farmer-panel"
            id="farmer-tab"
            className={`review-tab ${activeTab === 'farmer' ? 'active' : ''}`}
            onClick={() => { setActiveTab('farmer'); setShowWriteForm(false); }}
          >
            <Star size={18} />
            <span>Farmer Rating</span>
          </button>
        </div>

        {/* Tab Panels */}
        <div className="review-tab-panels">
          {/* Reviews Panel */}
          <div
            role="tabpanel"
            id="reviews-panel"
            aria-labelledby="reviews-tab"
            hidden={activeTab !== 'reviews'}
            className="tab-panel"
          >
            <AnimatePresence mode="wait">
              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Write Review Form */}
                  <AnimatePresence>
                    {showWriteForm && (
                      <motion.div
                        id="review-form-container"
                        key="write-form"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="review-form-wrapper"
                      >
                        <ReviewForm
                          productId={product.id}
                          productName={product.name}
                          farmerName={farmerName}
                          onClose={() => setShowWriteForm(false)}
                          onSubmitted={handleReviewSubmitted}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Reviews List */}
                  <ReviewList
                    productId={product.id}
                    farmerName={farmerName}
                    initialReviews={reviews}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Farmer Rating Panel */}
          <div
            role="tabpanel"
            id="farmer-panel"
            aria-labelledby="farmer-tab"
            hidden={activeTab !== 'farmer'}
            className="tab-panel"
          >
            <AnimatePresence mode="wait">
              {activeTab === 'farmer' && (
                <motion.div
                  key="farmer"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <FarmerRating
                    farmerName={farmerName}
                    farmerLocation={farmerLocation}
                    productCount={productCount}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default ReviewSection;