import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Filter, Loader2 } from 'lucide-react';
import './AdminSearch.css';

function AdminSearch({
  placeholder = 'Search...',
  value,
  onChange,
  onSearch,
  suggestions = [],
  recentSearches = [],
  loading = false,
  showSuggestions = true,
  debounceMs = 300,
  className = '',
  'aria-label': ariaLabel = 'Search',
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [debouncedValue, setDebouncedValue] = useState(value);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Debounce search value
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
      onChange?.(value);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [value, debounceMs, onChange]);

  // Handle search submission
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      onSearch?.(value);
      setShowDropdown(false);
    },
    [value, onSearch]
  );

  // Handle suggestion click
  const handleSuggestionClick = useCallback(
    (suggestion) => {
      onChange?.(suggestion);
      onSearch?.(suggestion);
      setShowDropdown(false);
      inputRef.current?.focus();
    },
    [onChange, onSearch]
  );

  // Handle recent search click
  const handleRecentClick = useCallback(
    (recent) => {
      onChange?.(recent);
      onSearch?.(recent);
      setShowDropdown(false);
      inputRef.current?.focus();
    },
    [onChange, onSearch]
  );

  // Clear search
  const handleClear = useCallback(
    (e) => {
      e.stopPropagation();
      onChange?.('');
      setShowDropdown(false);
      inputRef.current?.focus();
    },
    [onChange]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasSuggestions = showSuggestions && (suggestions.length > 0 || recentSearches.length > 0);
  const shouldShowDropdown = isFocused && hasSuggestions && !loading;

  return (
    <div className={`admin-search ${className}`} ref={dropdownRef}>
      <form onSubmit={handleSubmit} className="admin-search__form" role="search">
        <div className="admin-search__input-wrapper">
          <Search
            className="admin-search__icon"
            size={18}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            className="admin-search__input"
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              onChange?.(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              // Delay to allow clicks on suggestions
              setTimeout(() => setShowDropdown(false), 150);
            }}
            aria-label={ariaLabel}
            aria-autocomplete="list"
            aria-controls="admin-search-suggestions"
            aria-expanded={shouldShowDropdown}
            autoComplete="off"
            disabled={loading}
          />
          {value && !loading && (
            <button
              type="button"
              className="admin-search__clear"
              onClick={handleClear}
              aria-label="Clear search"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
          {loading && (
            <Loader2 className="admin-search__loader" size={18} aria-hidden="true" />
          )}
        </div>
        <Filter
          className="admin-search__filter-btn"
          size={18}
          aria-hidden="true"
          aria-label="Filters"
        />
      </form>

      <AnimatePresence>
        {shouldShowDropdown && (
          <motion.div
            id="admin-search-suggestions"
            className="admin-search__dropdown"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            role="listbox"
          >
            {suggestions.length > 0 && (
              <>
                <div className="admin-search__section-header">Suggestions</div>
                <ul className="admin-search__suggestions-list" role="presentation">
                  {suggestions.map((suggestion, index) => (
                    <li key={index} role="option">
                      <button
                        type="button"
                        className="admin-search__suggestion-item"
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        <Search size={16} aria-hidden="true" />
                        <span>{suggestion}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {recentSearches.length > 0 && (
              <>
                <div className="admin-search__section-header">Recent searches</div>
                <ul className="admin-search__suggestions-list" role="presentation">
                  {recentSearches.map((recent, index) => (
                    <li key={index} role="option">
                      <button
                        type="button"
                        className="admin-search__suggestion-item"
                        onClick={() => handleRecentClick(recent)}
                      >
                        <Search size={16} aria-hidden="true" style={{ opacity: 0.5 }} />
                        <span>{recent}</span>
                        <span className="admin-search__recent-badge">Recent</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {suggestions.length === 0 && recentSearches.length === 0 && (
              <div className="admin-search__no-results">
                <Search size={24} aria-hidden="true" />
                <p>No suggestions available</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminSearch;