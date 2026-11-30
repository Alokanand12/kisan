import { Star } from 'lucide-react';
import './RatingStars.css';

const RatingStars = ({ rating, maxRating = 5, size = 20, showValue = false, interactive = false, onClick, readOnly = false }) => {
  const stars = Array.from({ length: maxRating }, (_, i) => i + 1);
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  const handleStarClick = (starValue) => {
    if (interactive && !readOnly && onClick) {
      onClick(starValue);
    }
  };

  const handleKeyDown = (e, starValue) => {
    if (interactive && !readOnly && onClick) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick(starValue);
      }
    }
  };

  return (
    <div className="rating-stars" role="img" aria-label={`Rating: ${rating} out of ${maxRating} stars`}>
      {stars.map((star) => {
        let starType = 'empty';
        if (star <= fullStars) {
          starType = 'full';
        } else if (star === fullStars + 1 && hasHalfStar) {
          starType = 'half';
        }

        return (
          <button
            key={star}
            className={`star-btn star-${starType}`}
            onClick={() => handleStarClick(star)}
            onKeyDown={(e) => handleKeyDown(e, star)}
            disabled={readOnly || !interactive}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            tabIndex={interactive && !readOnly ? 0 : -1}
            type="button"
          >
            <Star size={size} className="star-icon" />
            {starType === 'half' && <Star size={size} className="star-icon half-fill" />}
          </button>
        );
      })}
      {showValue && (
        <span className="rating-value" aria-hidden="true">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default RatingStars;