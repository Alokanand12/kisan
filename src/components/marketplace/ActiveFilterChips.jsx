import { X } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

export function ActiveFilterChips({ activeFilters = {}, onClearFilter, activeFilterCount }) {
  const { t } = useTranslation('marketplace');

  const clearFilter = (key) => {
    onClearFilter?.(key);
  };

  const renderChips = () => {
    const chips = [];

    if (activeFilters.category) {
      chips.push(
        <span key="category" className="filter-chip">
          {t('category')}: {t(activeFilters.category)}
          <button onClick={() => clearFilter('category')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilters.location) {
      chips.push(
        <span key="location" className="filter-chip">
          {t('location')}: {activeFilters.location}
          <button onClick={() => clearFilter('location')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilters.priceMin || activeFilters.priceMax) {
      const minPrice = activeFilters.priceMin ? `₹${activeFilters.priceMin}` : '';
      const maxPrice = activeFilters.priceMax ? `₹${activeFilters.priceMax}` : '';
      chips.push(
        <span key="price" className="filter-chip">
          {t('priceRange')}: {minPrice} - {maxPrice}
          <button onClick={() => clearFilter('price')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilters.availability) {
      chips.push(
        <span key="availability" className="filter-chip">
          {t(activeFilters.availability === 'inStock' ? 'inStock' : 'lowStock')}
          <button onClick={() => clearFilter('availability')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilters.minRating > 0) {
      chips.push(
        <span key="rating" className="filter-chip">
          {t('rating')}: {'★'.repeat(activeFilters.minRating)}
          <button onClick={() => clearFilter('rating')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilters.organic) {
      chips.push(
        <span key="organic" className="filter-chip">
          {t('organic')}
          <button onClick={() => clearFilter('organic')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilters.seasonal) {
      chips.push(
        <span key="seasonal" className="filter-chip">
          {t('seasonal')}
          <button onClick={() => clearFilter('seasonal')}>
            <X size={14} />
          </button>
        </span>
      );
    }

    if (activeFilterCount > 3) {
      chips.push(
        <span key="more" className="filter-chip more-chip">
          +{activeFilterCount - 3} {t('more')}
        </span>
      );
    }

    return chips;
  };

  if (activeFilterCount === 0) return null;

  return (
    <div className="active-filter-chips">
      {renderChips()}
    </div>
  );
}