import { useTranslation } from '../../hooks/useTranslation';
import { Search, Filter, MapPin } from 'lucide-react';

export function MarketplaceEmptyState({
  type = 'noProducts',
  onClearSearch,
  onClearFilters,
  onOpenFilters
}) {
  const { t } = useTranslation('marketplace');

  const renderContent = () => {
    switch (type) {
      case 'noSearch':
        return (
          <div className="empty-state-content">
            <Search size={64} className="empty-icon" />
            <h3>{t('noResults')}</h3>
            <p>{t('noResultsTry')}</p>
            <button className="retry-btn" onClick={onClearSearch}>
              {t('clearSearch')}
            </button>
          </div>
        );

      case 'noFilters':
        return (
          <div className="empty-state-content">
            <Filter size={64} className="empty-icon" />
            <h3>{t('noProductsFound')}</h3>
            <p>{t('noProductsTry')}</p>
            <button className="retry-btn" onClick={onOpenFilters}>
              {t('filters')}
            </button>
          </div>
        );

      case 'noLocation':
        return (
          <div className="empty-state-content">
            <MapPin size={64} className="empty-icon" />
            <h3>{t('emptyMarketplace')}</h3>
            <p>{t('emptyMarketplaceTry')}</p>
            <button className="retry-btn">{t('selectLocation')}</button>
          </div>
        );

      default:
        return (
          <div className="empty-state-content">
            <Search size={64} className="empty-icon" />
            <h3>{t('noProducts')}</h3>
            <p>{t('adjustFilters')}</p>
            <div className="empty-actions">
              <button className="action-btn" onClick={onClearSearch}>
                {t('clearSearch')}
              </button>
              <button className="action-btn" onClick={onOpenFilters}>
                {t('filters')}
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="empty-state">
      {renderContent()}
    </div>
  );
}