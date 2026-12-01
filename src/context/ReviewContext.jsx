import { createContext, useContext, useState, useEffect } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';

export const ReviewContext = createContext(null);
const REVIEWS_STORAGE_KEY = 'kisansetu_reviews';

export function ReviewProvider({ children }) {
  const [reviews, setReviews] = useState(() => getStorageItem(REVIEWS_STORAGE_KEY, []));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setStorageItem(REVIEWS_STORAGE_KEY, reviews);
  }, [reviews]);

  const getProductReviews = (productId) => {
    return reviews.filter(review => review.productId === productId && review.isVisible !== false);
  };

  const getFarmerReviews = (farmerName) => {
    return reviews.filter(review => review.farmerName === farmerName && review.isVisible !== false);
  };

  const getAverageRating = (productId) => {
    const productReviews = getProductReviews(productId);
    if (productReviews.length === 0) return { average: 0, count: 0 };
    const sum = productReviews.reduce((acc, review) => acc + (Number(review.rating) || 0), 0);
    return {
      average: Math.round((sum / productReviews.length) * 10) / 10,
      count: productReviews.length
    };
  };

  const getFarmerAverageRating = (farmerName) => {
    const farmerReviews = getFarmerReviews(farmerName);
    if (farmerReviews.length === 0) return { average: 0, count: 0 };
    const sum = farmerReviews.reduce((acc, review) => acc + (Number(review.rating) || 0), 0);
    return {
      average: Math.round((sum / farmerReviews.length) * 10) / 10,
      count: farmerReviews.length
    };
  };

  const getRatingDistribution = (productId) => {
    const productReviews = getProductReviews(productId);
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    productReviews.forEach(r => {
      if (distribution[r.rating] !== undefined) {
        distribution[r.rating]++;
      }
    });
    return distribution;
  };

  const hasUserReviewed = (productId, userId, userEmail) => {
    const normalizedEmail = String(userEmail || '').trim().toLowerCase();
    return reviews.some((review) => {
      if (String(review.productId) !== String(productId)) return false;
      const sameId = userId != null && review.userId != null && String(review.userId) === String(userId);
      const sameEmail = normalizedEmail && String(review.userEmail || '').trim().toLowerCase() === normalizedEmail;
      return sameId || sameEmail;
    });
  };

  const addReview = (reviewData) => {
    const rating = Number(reviewData.rating);
    const comment = String(reviewData.comment || '').trim();
    if (!reviewData.productId || !reviewData.userId || !Number.isInteger(rating) || rating < 1 || rating > 5
      || comment.length < 10 || comment.length > 1000
      || hasUserReviewed(reviewData.productId, reviewData.userId, reviewData.userEmail)) return null;
    const newReview = {
      id: `review-${Date.now()}`,
      ...reviewData,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      helpful: 0,
    };
    setReviews(prev => [newReview, ...prev]);
    return newReview;
  };

  const updateReview = (reviewId, updates) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, ...updates } : r));
  };

  const deleteReview = (reviewId) => {
    setReviews(prev => prev.filter(r => r.id !== reviewId));
  };

  const markHelpful = (reviewId) => {
    setReviews(prev => prev.map(r =>
      r.id === reviewId ? { ...r, helpful: (Number(r.helpful) || 0) + 1 } : r
    ));
  };

  const value = {
    reviews,
    loading,
    getProductReviews,
    getFarmerReviews,
    getAverageRating,
    getFarmerAverageRating,
    getRatingDistribution,
    hasUserReviewed,
    addReview,
    updateReview,
    deleteReview,
    markHelpful,
  };

  return (
    <ReviewContext.Provider value={value}>
      {children}
    </ReviewContext.Provider>
  );
}

export function useReviews() {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReviews must be used within a ReviewProvider');
  }
  return context;
}