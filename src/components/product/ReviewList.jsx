import { useState, useMemo, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, Flag, ChevronDown, ChevronUp, Calendar, Star } from 'lucide-react';
import { ReviewContext } from '../../context/ReviewContext';
import { NotificationContext } from '../../context/NotificationContext';
import { useLanguage } from '../../context/LanguageContext';
import RatingStars from './RatingStars';
import './ReviewList.css';

const ReviewList = ({ productId, initialReviews = [] }) => {
  const { getProductReviews, markHelpful } = useContext(ReviewContext);
  const { addNotification } = useContext(NotificationContext);
  const { t, language } = useLanguage();
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(10);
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
          return Number(b.rating) - Number(a.rating);
        case 'lowest':
          return Number(a.rating) - Number(b.rating);
        case 'helpful':
          return Number(b.helpful || 0) - Number(a.helpful || 0);
        default:
          return 0;
      }
    });
  }, [reviews, sortBy]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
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
      title: t('review.thankYou'),
      message: t('review.helpfulThanks'),
      type: 'success',
    });
  };

  const handleReport = () => {
    addNotification({
      title: t('review.reportSubmittedTitle'),
      message: t('review.reportSubmittedMessage'),
      type: 'info',
    });
  };

  if (reviews.length === 0) {
    return (
      <div className="review-list empty">
        <div className="empty-state">
          <Star size={48} className="empty-icon" />
          <h3>{t('review.noReviewsYet')}</h3>
          <p>{t('review.beFirstToReview')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="review-list">
      {/* Sort Dropdown */}
      <div className="review-list-toolbar">
        <label htmlFor="review-sort" className="sort-label">{t('review.sortBy')}:</label>
        <select
          id="review-sort"
          className="sort-select"
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); setVisibleCount(10); }}
        >
          <option value="newest">{t('review.newestFirst')}</option>
          <option value="oldest">{t('review.oldestFirst')}</option>
          <option value="highest">{t('review.highestRating')}</option>
          <option value="lowest">{t('review.lowestRating')}</option>
          <option value="helpful">{t('review.mostHelpful')}</option>
        </select>
        <span className="review-count">{t('review.reviewCount').replace('{count}', String(reviews.length))}</span>
      </div>

      {/* Reviews */}
      <div className="reviews-container" role="list" aria-label={t('pages.product.customerReviews')}>
        <AnimatePresence mode="popLayout">
          {sortedReviews.slice(0, visibleCount).map((review, index) => (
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
                <h4 className="review-title">{review.title || t('review.writeReview')}</h4>
                <p className="review-comment">
                  {expandedReviews.has(review.id) ? String(review.comment || '') : String(review.comment || '').substring(0, 200)}
                  {String(review.comment || '').length > 200 && !expandedReviews.has(review.id) && '...'}
                </p>
                {String(review.comment || '').length > 200 && (
                  <button
                    className="read-more-btn"
                    onClick={() => toggleExpand(review.id)}
                    aria-expanded={expandedReviews.has(review.id)}
                    aria-controls={`review-${review.id}`}
                  >
                    {expandedReviews.has(review.id) ? (
                      <>{t('review.showLess')} <ChevronUp size={14} /></>
                    ) : (
                      <>{t('review.readMore')} <ChevronDown size={14} /></>
                    )}
                  </button>
                )}
              </div>

              <div className="review-footer">
                <div className="review-actions">
                  <button
                    className="review-action-btn"
                    onClick={() => handleHelpful(review.id)}
                    aria-label={`${t('review.helpful')} (${Number(review.helpful) || 0})`}
                  >
                    <ThumbsUp size={16} /> {t('review.helpful')} ({Number(review.helpful) || 0})
                  </button>
                  <button
                    className="review-action-btn"
                    onClick={handleReport}
                    aria-label={t('review.report')}
                  >
                    <Flag size={16} /> {t('review.report')}
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {/* Pagination placeholder */}
      {sortedReviews.length > visibleCount && (
        <div className="review-pagination">
          <button className="btn btn-outline" onClick={() => setVisibleCount((count) => count + 10)}>{t('review.loadMore')}</button>
        </div>
      )}
    </div>
  );
};

export default ReviewList;