import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, ChevronUp, Filter, SlidersHorizontal, Tag, Calendar, DollarSign, User, Truck, Star, MoreHorizontal } from 'lucide-react';

function AdminFilters({
  filters = [],
  values,
  onChange,
  onClear,
  onApply,
  collapsed = false,
  onToggleCollapse,
  className = '',
  showActiveCount = true,
}) {
  const [isExpanded, setIsExpanded] = useState(!collapsed);
  const [openDropdown, setOpenDropdown] = useState(null);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Count active filters
  const activeCount = Object.entries(values).filter(([_, value]) => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== '' && value !== null && value !== undefined;
  }).length;

  const handleFilterChange = (key, value) => {
    onChange?.({ ...values, [key]: value });
    // Close dropdown for select filters after selection
    if (openDropdown === key) {
      setOpenDropdown(null);
    }
  };

  const handleClearAll = () => {
    const clearedValues = {};
    filters.forEach((filter) => {
      if (filter.type === 'multiselect' || filter.type === 'checkbox') {
        clearedValues[filter.key] = [];
      } else if (filter.type === 'range') {
        clearedValues[filter.key] = { min: '', max: '' };
      } else {
        clearedValues[filter.key] = filter.defaultValue ?? '';
      }
    });
    onChange?.(clearedValues);
    onClear?.();
  };

  const renderFilter = (filter) => {
    const value = values[filter.key];
    const isActive = Array.isArray(value) ? value.length > 0 : value !== '' && value !== null && value !== undefined;

    switch (filter.type) {
      case 'select':
        return (
          <div
            key={filter.key}
            className="admin-filters__item"
            style={{ width: filter.width }}
          >
            <label htmlFor={`filter-${filter.key}`} className="admin-filters__label">
              {filter.label}
            </label>
            <div className="admin-filters__select-wrapper">
              <select
                id={`filter-${filter.key}`}
                className={`admin-filters__select ${isActive ? 'admin-filters__select--active' : ''}`}
                value={value || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                onClick={() => setOpenDropdown(filter.key === openDropdown ? null : filter.key)}
              >
                <option value="">All {filter.label}</option>
                {filter.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="admin-filters__select-icon" aria-hidden="true" />
            </div>
          </div>
        );

      case 'multiselect':
        return (
          <div
            key={filter.key}
            className="admin-filters__item"
            style={{ width: filter.width }}
            ref={dropdownRef}
          >
            <label className="admin-filters__label">{filter.label}</label>
            <div className="admin-filters__multiselect">
              <button
                type="button"
                className={`admin-filters__multiselect-trigger ${isActive ? 'admin-filters__multiselect-trigger--active' : ''}`}
                onClick={() => setOpenDropdown(filter.key === openDropdown ? null : filter.key)}
                aria-haspopup="listbox"
                aria-expanded={openDropdown === filter.key}
              >
                <span className="admin-filters__multiselect-text">
                  {value && value.length > 0
                    ? value.slice(0, 2).map((v) => filter.options?.find((o) => o.value === v)?.label || v).join(', ') + (value.length > 2 ? ` +${value.length - 2}` : '')
                    : `All ${filter.label}`}
                </span>
                {openDropdown === filter.key ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              <AnimatePresence>
                {openDropdown === filter.key && (
                  <motion.div
                    className="admin-filters__multiselect-dropdown"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    role="listbox"
                  >
                    {filter.options?.map((opt) => (
                      <label key={opt.value} className="admin-filters__multiselect-option">
                        <input
                          type="checkbox"
                          checked={value?.includes(opt.value)}
                          onChange={(e) => {
                            const newValue = e.target.checked
                              ? [...(value || []), opt.value]
                              : (value || []).filter((v) => v !== opt.value);
                            handleFilterChange(filter.key, newValue);
                          }}
                        />
                        <span>{opt.label}</span>
                        {opt.count !== undefined && (
                          <span className="admin-filters__multiselect-count">{opt.count}</span>
                        )}
                      </label>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        );

      case 'checkbox':
        return (
          <div key={filter.key} className="admin-filters__item" style={{ width: filter.width }}>
            <label className="admin-filters__checkbox">
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => handleFilterChange(filter.key, e.target.checked)}
              />
              <span className="admin-filters__checkbox-text">{filter.label}</span>
            </label>
          </div>
        );

      case 'range':
        return (
          <div key={filter.key} className="admin-filters__item admin-filters__item--range" style={{ width: filter.width }}>
            <label className="admin-filters__label">{filter.label}</label>
            <div className="admin-filters__range">
              <input
                type="number"
                className="admin-filters__range-input"
                placeholder="Min"
                value={value?.min || ''}
                onChange={(e) => handleFilterChange(filter.key, { ...value, min: e.target.valueAsNumber || '' })}
                min={filter.min}
                max={filter.max}
                step={filter.step}
              />
              <span className="admin-filters__range-separator">–</span>
              <input
                type="number"
                className="admin-filters__range-input"
                placeholder="Max"
                value={value?.max || ''}
                onChange={(e) => handleFilterChange(filter.key, { ...value, max: e.target.valueAsNumber || '' })}
                min={filter.min}
                max={filter.max}
                step={filter.step}
              />
            </div>
          </div>
        );

      case 'date':
        return (
          <div key={filter.key} className="admin-filters__item" style={{ width: filter.width }}>
            <label htmlFor={`filter-${filter.key}`} className="admin-filters__label">
              {filter.label}
            </label>
            <div className="admin-filters__date-wrapper">
              <Calendar size={18} className="admin-filters__date-icon" aria-hidden="true" />
              <input
                id={`filter-${filter.key}`}
                type="date"
                className={`admin-filters__date-input ${isActive ? 'admin-filters__date-input--active' : ''}`}
                value={value || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                min={filter.min}
                max={filter.max}
              />
            </div>
          </div>
        );

      case 'daterange':
        return (
          <div key={filter.key} className="admin-filters__item admin-filters__item--range" style={{ width: filter.width }}>
            <label className="admin-filters__label">{filter.label}</label>
            <div className="admin-filters__date-range">
              <div className="admin-filters__date-wrapper">
                <Calendar size={18} className="admin-filters__date-icon" aria-hidden="true" />
                <input
                  type="date"
                  className={`admin-filters__date-input ${value?.start ? 'admin-filters__date-input--active' : ''}`}
                  value={value?.start || ''}
                  onChange={(e) => handleFilterChange(filter.key, { ...value, start: e.target.value })}
                  max={value?.end || filter.max}
                />
              </div>
              <span className="admin-filters__range-separator">to</span>
              <div className="admin-filters__date-wrapper">
                <Calendar size={18} className="admin-filters__date-icon" aria-hidden="true" />
                <input
                  type="date"
                  className={`admin-filters__date-input ${value?.end ? 'admin-filters__date-input--active' : ''}`}
                  value={value?.end || ''}
                  onChange={(e) => handleFilterChange(filter.key, { ...value, end: e.target.value })}
                  min={value?.start || filter.min}
                  max={filter.max}
                />
              </div>
            </div>
          </div>
        );

      case 'text':
        return (
          <div key={filter.key} className="admin-filters__item" style={{ width: filter.width }}>
            <label htmlFor={`filter-${filter.key}`} className="admin-filters__label">
              {filter.label}
            </label>
            <input
              id={`filter-${filter.key}`}
              type="text"
              className="admin-filters__text-input"
              placeholder={filter.placeholder || `Search ${filter.label}...`}
              value={value || ''}
              onChange={(e) => handleFilterChange(filter.key, e.target.value)}
            />
          </div>
        );

      default:
        return null;
    }
  };

  if (!isExpanded && collapsed) {
    return (
      <button
        type="button"
        className={`admin-filters__collapse-btn ${activeCount > 0 ? 'admin-filters__collapse-btn--active' : ''}`}
        onClick={() => onToggleCollapse?.(true)}
        aria-label="Expand filters"
        aria-expanded={false}
      >
        <Filter size={18} aria-hidden="true" />
        <span>Filters</span>
        {showActiveCount && activeCount > 0 && (
          <span className="admin-filters__badge">{activeCount}</span>
        )}
      </button>
    );
  }

  return (
    <div className={`admin-filters ${className} ${collapsed ? 'admin-filters--collapsible' : ''}`}>
      <div className="admin-filters__header">
        <div className="admin-filters__title">
          <SlidersHorizontal size={18} aria-hidden="true" />
          <h3>Filters</h3>
        </div>
        <div className="admin-filters__header-actions">
          {activeCount > 0 && (
            <button
              type="button"
              className="admin-filters__clear-btn"
              onClick={handleClearAll}
            >
              <X size={14} aria-hidden="true" />
              Clear all
            </button>
          )}
          {collapsed && (
            <button
              type="button"
              className="admin-filters__collapse-btn-internal"
              onClick={() => onToggleCollapse?.(false)}
              aria-label="Collapse filters"
              aria-expanded={true}
            >
              <ChevronUp size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="admin-filters__body">
        <div className="admin-filters__grid">
          {filters.map(renderFilter)}
        </div>

        <div className="admin-filters__actions">
          <button type="button" className="admin-filters__btn admin-filters__btn--secondary" onClick={handleClearAll}>
            <X size={16} aria-hidden="true" />
            Clear
          </button>
          <button type="button" className="admin-filters__btn admin-filters__btn--primary" onClick={onApply}>
            <Filter size={16} aria-hidden="true" />
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminFilters;