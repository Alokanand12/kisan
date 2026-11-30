import { getAvailableCategories, getAvailableLocations } from '../../utils/filterProducts';
import { useTranslation } from '../../hooks/useTranslation';
import { X } from 'lucide-react';

const CATEGORY_KEYS = {
  Vegetables: 'vegetables',
  Fruits: 'fruits',
  Grains: 'grains',
  Pulses: 'pulses',
  Spices: 'spices',
  'Dairy Products': 'dairy',
};

function MarketplaceFilterSidebar({
  products,
  activeFilters,
  onFilterChange,
  onClose,
  mobile = false,
}) {
  const { t } = useTranslation('marketplace');
  const categories = getAvailableCategories(products).filter((category) => category !== 'All');
  const locations = getAvailableLocations(products);

  const updateFilter = (key, value) => {
    const next = { ...activeFilters };
    if (value === '' || value === false || value == null) {
      delete next[key];
    } else {
      next[key] = value;
    }
    onFilterChange(next);
  };

  const clearFilters = () => onFilterChange({});

  return (
    <aside className={`ks-marketplace__sidebar ${mobile ? 'is-mobile' : ''}`} aria-label={t('filters')}>
      <div className="ks-marketplace__sidebar-heading">
        <h2>{t('filters')}</h2>
        {mobile && (
          <button type="button" className="ks-marketplace__icon-button" onClick={onClose} aria-label={t('closeFilters')}>
            <X size={19} aria-hidden="true" />
          </button>
        )}
      </div>

      <button type="button" className="ks-marketplace__clear" onClick={clearFilters}>
        {t('clearAllFilters')}
      </button>

      <fieldset className="ks-marketplace__filter-group">
        <legend>{t('category')}</legend>
        <label className="ks-marketplace__radio">
          <input
            type="radio"
            name={mobile ? 'mobile-marketplace-category' : 'marketplace-category'}
            checked={!activeFilters.category}
            onChange={() => updateFilter('category', '')}
          />
          <span>{t('allCategories')}</span>
          <span className="ks-marketplace__category-count">{products.length}</span>
        </label>
        {categories.map((category) => {
          const count = products.filter((product) => product.category === category).length;
          return (
            <label className="ks-marketplace__radio" key={category}>
              <input
                type="radio"
                name={mobile ? 'mobile-marketplace-category' : 'marketplace-category'}
                checked={activeFilters.category === category}
                onChange={() => updateFilter('category', category)}
              />
              <span>{t(CATEGORY_KEYS[category] || category)}</span>
              <span className="ks-marketplace__category-count">{count}</span>
            </label>
          );
        })}
      </fieldset>

      <fieldset className="ks-marketplace__filter-group">
        <legend>{t('priceRange')}</legend>
        <div className="ks-marketplace__price-fields">
          <label>
            <span>{t('minPrice')}</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={activeFilters.priceMin ?? ''}
              onChange={(event) => updateFilter('priceMin', event.target.value ? Number(event.target.value) : '')}
              placeholder="₹0"
            />
          </label>
          <label>
            <span>{t('maxPrice')}</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={activeFilters.priceMax ?? ''}
              onChange={(event) => updateFilter('priceMax', event.target.value ? Number(event.target.value) : '')}
              placeholder="₹500"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="ks-marketplace__filter-group">
        <legend>{t('location')}</legend>
        <select
          value={activeFilters.location || ''}
          onChange={(event) => updateFilter('location', event.target.value)}
          aria-label={t('filterByLocation')}
        >
          <option value="">{t('allLocations')}</option>
          {locations.map((location) => <option value={location} key={location}>{location}</option>)}
        </select>
      </fieldset>

      <fieldset className="ks-marketplace__filter-group">
        <legend>{t('filterByAvailability')}</legend>
        <label className="ks-marketplace__check">
          <input
            type="checkbox"
            checked={activeFilters.availability === 'inStock'}
            onChange={(event) => updateFilter('availability', event.target.checked ? 'inStock' : '')}
          />
          <span>{t('inStock')}</span>
        </label>
        <label className="ks-marketplace__check">
          <input
            type="checkbox"
            checked={Boolean(activeFilters.organic)}
            onChange={(event) => updateFilter('organic', event.target.checked)}
          />
          <span>{t('organic')}</span>
        </label>
        <label className="ks-marketplace__check">
          <input
            type="checkbox"
            checked={Boolean(activeFilters.seasonal)}
            onChange={(event) => updateFilter('seasonal', event.target.checked)}
          />
          <span>{t('seasonal')}</span>
        </label>
      </fieldset>
    </aside>
  );
}

export default MarketplaceFilterSidebar;
