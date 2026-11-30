import { useLanguage } from '../../context/LanguageContext';

/**
 * Reusable loading state component.
 */
export function LoadingState({ message, size = 'md', className = '' }) {
  const { t } = useLanguage();

  return (
    <div
      className={`loading-state loading-state--${size} ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="loading-state__spinner" aria-hidden="true" />
      <p className="loading-state__message">{message || t('common.loading')}</p>
    </div>
  );
}

export function SkeletonCard({ className = '', count = 4 }) {
  return (
    <div className={`skeleton-grid ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-card__image" />
          <div className="skeleton-card__title" />
          <div className="skeleton-card__subtitle" />
          <div className="skeleton-card__price" />
        </div>
      ))}
    </div>
  );
}