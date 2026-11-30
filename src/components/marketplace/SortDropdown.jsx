import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { SORT_OPTIONS } from '../../utils/sortProducts';
import { ChevronDown } from 'lucide-react';

export function SortDropdown({ sortBy, onSortChange, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { t } = useTranslation('marketplace');

  const currentSort = SORT_OPTIONS.find(opt => opt.value === sortBy) || SORT_OPTIONS[0];

  const handleSelect = (option) => {
    onSortChange?.(option.value);
    setIsOpen(false);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`sort-dropdown ${className}`} ref={dropdownRef}>
      <button
        className="sort-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="sort-label">{t('sortBy')}</span>
        <span className="sort-value">{currentSort.label}</span>
        <ChevronDown
          size={18}
          className={`sort-icon ${isOpen ? 'rotated' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="sort-options">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              className={`sort-option ${sortBy === option.value ? 'active' : ''}`}
              onClick={() => handleSelect(option)}
            >
              {option.label}
              {sortBy === option.value && <span className="check-mark">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}