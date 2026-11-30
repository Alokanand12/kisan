import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, X, AlertCircle, Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { AuthContext } from '../../context/AuthContext';
import { ReviewContext } from '../../context/ReviewContext';
import { NotificationContext } from '../../context/NotificationContext';
import { validateRequired } from '../../utils/validation';
import RatingStars from './RatingStars';
import { ErrorMessage } from '../common/ErrorMessage';
import './ReviewForm.css';

const ReviewForm = ({ productId, productName, farmerName, onClose, onSubmitted }) => {
  const { t } = useLanguage();
  const { user } = useContext(AuthContext);
  const { addReview, hasUserReviewed } = useContext(ReviewContext);
  const { addNotification } = useContext(NotificationContext);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (rating === 0) newErrors.rating = t('review.ratingRequired');
    if (!validateRequired(title)) newErrors.title = t('review.titleRequired');
    if (!validateRequired(comment)) newErrors.comment = t('review.commentRequired');
    else if (comment.trim().length < 10) newErrors.comment = t('review.commentMinLength');
    else if (comment.trim().length > 1000) newErrors.comment = t('review.commentMaxLength');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Check if user is logged in (demo mode allows mock user)
    if (!user) {
      addNotification({
        title: 'Login Required',
        message: 'Please log in to submit a review',
        type: 'warning',
      });
      return;
    }

    // Check if user already reviewed this product
    if (hasUserReviewed(productId, user.id)) {
      addNotification({
        title: 'Already Reviewed',
        message: 'You have already reviewed this product',
        type: 'warning',
      });
      return;
    }

    setSubmitting(true);

    try {
      const reviewData = {
        productId,
        productName,
        farmerName,
        userId: user.id,
        userName: user.name || 'Customer',
        rating,
        title: title.trim(),
        comment: comment.trim(),
      };

      addReview(reviewData);

      addNotification({
        title: 'Review Submitted',
        message: 'Thank you for your review!',
        type: 'success',
      });

      if (onSubmitted) onSubmitted();
      if (onClose) onClose();
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Failed to submit review. Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (onClose) onClose();
  };

  const alreadyReviewed = user && hasUserReviewed(productId, user.id);

  if (alreadyReviewed) {
    return (
      <motion.div className="review-form already-reviewed" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="already-reviewed-message">
          <Info size={24} />
          <p>You have already reviewed this product. Thank you!</p>
        </div>
        <button className="btn btn-secondary" onClick={handleCancel}>Close</button>
      </motion.div>
    );
  }

  return (
    <motion.form className="review-form" onSubmit={handleSubmit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="review-form-header">
        <h3>Write a Review</h3>
        <button type="button" className="close-btn" onClick={handleCancel} aria-label="Close review form">
          <X size={20} />
        </button>
      </div>

      <p className="review-form-subtitle">Share your experience with <strong>{productName}</strong> from {farmerName}</p>

      {/* Rating Selection */}
      <div className="form-group">
        <label className="form-label">Your Rating <span className="required">*</span></label>
        <RatingStars
          rating={rating}
          interactive
          onClick={setRating}
          size={32}
          className="rating-input"
          aria-label="Select rating"
        />
        {errors.rating && <ErrorMessage message={errors.rating} type="error" />}
      </div>

      {/* Title Input */}
      <div className="form-group">
        <label htmlFor="review-title" className="form-label">Review Title <span className="required">*</span></label>
        <input
          type="text"
          id="review-title"
          className={`form-input ${errors.title ? 'error' : ''}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience..."
          maxLength={100}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && <ErrorMessage message={errors.title} type="error" />}
      </div>

      {/* Comment Textarea */}
      <div className="form-group">
        <label htmlFor="review-comment" className="form-label">Your Review <span className="required">*</span></label>
        <textarea
          id="review-comment"
          className={`form-textarea ${errors.comment ? 'error' : ''}`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Describe your experience with this product... (minimum 10 characters)"
          rows={5}
          maxLength={1000}
          aria-describedby={errors.comment ? 'comment-error' : 'comment-hint'}
        />
        {errors.comment ? (
          <ErrorMessage message={errors.comment} type="error" />
        ) : (
          <span id="comment-hint" className="hint-text">{comment.length}/1000 characters</span>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={handleCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting || rating === 0}>
          {submitting ? (
            <>
              <span className="spinner" />
              Submitting...
            </>
          ) : (
            <>
              <Send size={18} /> Submit Review
            </>
          )}
        </button>
      </div>

      <p className="review-guidelines">
        <Info size={14} /> By submitting, you confirm this is your genuine experience. Reviews may be moderated.
      </p>
    </motion.form>
  );
};

export default ReviewForm;