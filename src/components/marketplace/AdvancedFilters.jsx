import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { getAvailableCategories, getAvailableFarmers, getAvailableLocations } from '../../utils/filterProducts';
import { ChevronDown, X } from 'lucide-react';

export function AdvancedFilters({ products = [], activeFilters = {}, onFilterChange, onClose }) {
  const [openSections, setOpenSections] = useState({
    category: false,
    price: false,
    location: false,
    availability: false,
    rating: false,
    organic: false,
    seasonal: false
  });

  const [priceRange, setPriceRange] = useState({
    min: activeFilters.priceMin || '',
    max: activeFilters.priceMax || ''
  });

  const [selectedCategory, setSelectedCategory] = useState(activeFilters.category || '');
  const [selectedLocation, setSelectedLocation] = useState(activeFilters.location || '');
  const [selectedAvailability, setSelectedAvailability] = useState(activeFilters.availability || '');
  const [selectedRating, setSelectedRating] = useState(activeFilters.minRating || 0);
  const [organicOnly, setOrganicOnly] = useState(activeFilters.organic || false);
  const [seasonalOnly, setSeasonalOnly] = useState(activeFilters.seasonal || false);

  const { t } = useTranslation('marketplace');

  const categories = useMemo(() => getAvailableCategories(products), [products]);
  const locations = useMemo(() => getAvailableLocations(products), [products]);
  const farmers = useMemo(() => getAvailableFarmers(products), [products]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count++;
    if (priceRange.min || priceRange.max) count++;
    if (selectedLocation) count++;
    if (selectedAvailability) count++;
    if (selectedRating > 0) count++;
    if (organicOnly) count++;
    if (seasonalOnly) count++;
    return count;
  }, [selectedCategory, priceRange, selectedLocation, selectedAvailability, selectedRating, organicOnly, seasonalOnly]);

  const handleApplyFilters = () => {
    const filters = {};
    if (selectedCategory) filters.category = selectedCategory;
    if (priceRange.min) filters.priceMin = parseInt(priceRange.min, 10);
    if (priceRange.max) filters.priceMax = parseInt(priceRange.max, 10);
    if (selectedLocation) filters.location = selectedLocation;
    if (selectedAvailability) filters.availability = selectedAvailability;
    if (selectedRating > 0) filters.minRating = selectedRating;
    if (organicOnly) filters.organic = true;
    if (seasonalOnly) filters.seasonal = true;

    onFilterChange?.(filters);
  };

  const handleClearAll = () => {
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
    setSelectedLocation('');
    setSelectedAvailability('');
    setSelectedRating(0);
    setOrganicOnly(false);
    setSeasonalOnly(false);
    onFilterChange?.({});
    onClose?.();
  };

  const toggleSection = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  useEffect(() => {
    handleApplyFilters();
  }, [selectedCategory, priceRange, selectedLocation, selectedAvailability, selectedRating, organicOnly, seasonalOnly]);

  return (
    <div className="advanced-filters">
      <div className="filters-header">
        <h3>{t('filters')}</h3>
        {activeFilterCount > 0 && (
          <span className="active-count">{t('activeFilters', { count: activeFilterCount })}</span>
        )}
        <button onClick={onClose} className="close-filters">
          <X size={20} />
        </button>
      </div>

      <button className="clear-all-btn" onClick={handleClearAll}>
        {t('clearAllFilters')}
      </button>

      <div className="filter-section">
        <button
          className={`section-header ${selectedCategory ? 'active' : ''}`}
          onClick={() => toggleSection('category')}
        >
          {t('category')}
          <ChevronDown
            size={18}
            className={openSections.category ? 'rotated' : ''}
          />
        </button>
        {openSections.category && (
          <div className="section-options">
            <button
              className={`option ${!selectedCategory ? 'active' : ''}`}
              onClick={() => setSelectedCategory('')}
            >
              {t('allCategories')}
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                className={`option ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {t(cat)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="filter-section">
        <button
          className={`section-header ${priceRange.min || priceRange.max ? 'active' : ''}`}
          onClick={() => toggleSection('price')}
        >
          {t('priceRange')}
          <ChevronDown
            size={18}
            className={openSections.price ? 'rotated' : ''}
          />
        </button>
        {openSections.price && (
          <div className="section-options price-options">
            <input
              type="number"
              placeholder={t('minPrice')}
              value={priceRange.min}
              onChange={e => setPriceRange({ ...priceRange, min: e.target.value })}
              className="price-input"
            />
            <span className="price-divider">-</span>
            <input
              type="number"
              placeholder={t('maxPrice')}
              value={priceRange.max}
              onChange={e => setPriceRange({ ...priceRange, max: e.target.value })}
              className="price-input"
            />
          </div>
        )}
      </div>

      <div className="filter-section">
        <button
          className={`section-header ${selectedLocation ? 'active' : ''}`}
          onClick={() => toggleSection('location')}
        >
          {t('location')}
          <ChevronDown
            size={18}
            className={openSections.location ? 'rotated' : ''}
          />
        </button>
        {openSections.location && (
          <div className="section-options">
            {locations.map(loc => (
              <button
                key={loc}
                className={`option ${selectedLocation === loc ? 'active' : ''}`}
                onClick={() => setSelectedLocation(loc)}
              >
                {loc}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="filter-section">
        <button
          className="section-header"
          onClick={() => toggleSection('availability')}
        >
          {t('filterByAvailability')}
          <ChevronDown
            size={18}
            className={openSections.availability ? 'rotated' : ''}
          />
        </button>
        {openSections.availability && (
          <div className="section-options">
            <button
              className={`option ${selectedAvailability === 'inStock' ? 'active' : ''}`}
              onClick={() => setSelectedAvailability('inStock')}
            >
              {t('inStock')}
            </button>
            <button
              className={`option ${selectedAvailability === 'lowStock' ? 'active' : ''}`}
              onClick={() => setSelectedAvailability('lowStock')}
            >
              {t('lowStock')}
            </button>
          </div>
        )}
      </div>

      <div className="filter-section">
        <button
          className={`section-header ${selectedRating > 0 ? 'active' : ''}`}
          onClick={() => toggleSection('rating')}
        >
          {t('filterByFarmerRating')}
          <ChevronDown
            size={18}
            className={openSections.rating ? 'rotated' : ''}
          />
        </button>
        {openSections.rating && (
          <div className="section-options rating-options">
            {[5, 4, 3, 2, 1].map(rating => (
              <button
                key={rating}
                className={`option ${selectedRating >= rating ? 'active' : ''}`}
                onClick={() => setSelectedRating(rating)}
              >
                {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                <span className="rating-label">{t(`${rating}StarsAndAbove`)}</span>
              </button>
            ))}
            <button
              className={`option ${selectedRating === 0 ? 'active' : ''}`}
              onClick={() => setSelectedRating(0)}
            >
              {t('allRatings')}
            </button>
          </div>
        )}
      </div>

      <div className="filter-section checkbox-section">
        <label className="checkbox-option">
          <input
            type="checkbox"
            checked={organicOnly}
            onChange={e => setOrganicOnly(e.target.checked)}
            className="checkbox-input"
          />
          <span className="checkbox-label">{t('organic')}</span>
        </label>
      </div>

      <div className="filter-section checkbox-section">
        <label className="checkbox-option">
          <input
            type="checkbox"
            checked={seasonalOnly}
            onChange={e => setSeasonalOnly(e.target.checked)}
            className="checkbox-input"
          />
          <span className="checkbox-label">{t('seasonal')}</span>
        </label>
      </div>

      <button className="apply-filters-btn" onClick={handleApplyFilters}>
        {t('filters')}
      </button>
    </div>
  );
}