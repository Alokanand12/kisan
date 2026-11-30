import { useState, useMemo, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, Flag, ChevronDown, ChevronUp, Calendar, User, Star } from 'lucide-react';
import { ReviewContext } from '../../context/ReviewContext';
import { NotificationContext } from '../../context/NotificationContext';
import RatingStars from './RatingStars';
import './ReviewList.css';

const ReviewList = ({ productId, farmerName, initialReviews = [] }) => {
  const { getProductReviews, markHelpful } = useContext(ReviewContext);
  const { addNotification } = useContext(NotificationContext);
  const [sortBy, setSortBy] = useState('newest');
  const [expandedReviews, setExpandedReviews] = useState(new Set());

  const reviews = initialReviews.length > 0 ? initialReviews : getProductReviews(productId);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'highest':
          return b.rating - a.rating;
        case 'lowest':
          return a.rating - b.rating;
        case 'helpful':
          return b.helpful - a.helpful;
        default:
          return 0;
      }
    });
  }, [reviews, sortBy]);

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

  const toggleExpand = (reviewId) => {
    setExpandedReviews(prev => {
      const next = new Set(prev);
      if (next.has(reviewId)) {
        next.delete(reviewId);
      } else {
        next.add(reviewId);
      }
      return next;
    });
  };

  const handleHelpful = (reviewId) => {
    markHelpful(reviewId);
    addNotification({
      title: 'Thanks!',
      message: 'Your feedback helps other customers.',
      type: 'success',
    });
  };

  const handleReport = (reviewId) => {
    addNotification({
      title: 'Reported',
      message: 'This review has been reported for moderation.',
      type: 'info',
    });
  };

  if (reviews.length === 0) {
    return (
      <div className="review-list empty">
        <div className="empty-state">
          <Star size={48} className="empty-icon" />
          <h3>No Reviews Yet</h3>
          <p>Be the first to review this product!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="review-list">
      {/* Sort Dropdown */}
      <div className="review-list-toolbar">
        <label htmlFor="review-sort" className="sort-label">Sort by:</label>
        <select
          id="review-sort"
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest">Highest Rating</option>
          <option value="lowest">Lowest Rating</option>
          <option value="helpful">Most Helpful</option>
        </select>
        <span className="review-count">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Reviews */}
      <div className="reviews-container" role="list" aria-label="Customer reviews">
        <AnimatePresence mode="popLayout">
          {sortedReviews.map((review, index) => (
            <motion.article
              key={review.id}
              className="review-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              role="listitem"
            >
              <div className="review-header">
                <div className="reviewer-info">
                  <div className="reviewer-avatar">
                    {review.userName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="reviewer-details">
                    <span className="reviewer-name">{review.userName || 'Anonymous'}</span>
                    <span className="review-date">
                      <Calendar size={12} /> {formatDate(review.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="review-rating">
                  <RatingStars rating={review.rating} size={16} showValue />
                </div>
              </div>

              <div className="review-content">
                <h4 className="review-title">{review.title}</h4>
                <p className="review-comment">
                  {expandedReviews.has(review.id) ? review.comment : review.comment.substring(0, 200)}
                  {review.comment.length > 200 && !expandedReviews.has(review.id) && '...'}
                </p>
                {review.comment.length > 200 && (
                  <button
                    className="read-more-btn"
                    onClick={() => toggleExpand(review.id)}
                    aria-expanded={expandedReviews.has(review.id)}
                    aria-controls={`review-${review.id}`}
                  >
                    {expandedReviews.has(review.id) ? (
                      <>Show Less <ChevronUp size={14} /></>
                    ) : (
                      <>Read More <ChevronDown size={14} /></>
                    )}
                  </button>
                )}
              </div>

              <div className="review-footer">
                <div className="review-actions">
                  <button
                    className="review-action-btn"
                    onClick={() => handleHelpful(review.id)}
                    aria-label={`Mark as helpful (${review.helpful})`}
                  >
                    <ThumbsUp size={16} /> Helpful ({review.helpful})
                  </button>
                  <button
                    className="review-action-btn"
                    onClick={() => handleReport(review.id)}
                    aria-label="Report review"
                  >
                    <Flag size={16} /> Report
                  </button>
                </div>
                {review.verifiedPurchase && (
                  <span className="verified-badge">
                    <CheckCircle size={14} /> Verified Purchase
                  </span>
                )}
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {/* Pagination placeholder */}
      {sortedReviews.length > 10 && (
        <div className="review-pagination">
          <button className="btn btn-outline">Load More Reviews</button>
        </div>
      )}
    </div>
  );
};

// Import CheckCircle for verified badge
import { CheckCircle } from 'lucide-react';

export default ReviewList;