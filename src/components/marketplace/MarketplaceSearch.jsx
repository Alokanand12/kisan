import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { getSearchSuggestions, getRecentSearches, saveRecentSearch } from '../../utils/searchProducts';
import { Search } from 'lucide-react';

export function MarketplaceSearch({ products = [], onSearch, className = '', initialValue = '' }) {
  const [searchTerm, setSearchTerm] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);
  const { t } = useTranslation('marketplace');

  useEffect(() => {
    const recent = getRecentSearches(10);
    setRecentSearches(recent);
  }, []);

  useEffect(() => {
    setSearchTerm(initialValue);
    if (initialValue) onSearch?.(initialValue);
  }, [initialValue, onSearch]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim().length > 0) {
      const sugs = getSearchSuggestions(products, value);
      setSuggestions(sugs.slice(0, 8));
    } else {
      setSuggestions([]);
    }
    setShowSuggestions(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      handleSearch(searchTerm.trim());
      setShowSuggestions(false);
    }
  };

  const handleSearch = (term) => {
    if (term.trim()) {
      saveRecentSearch(term);
      const updated = getRecentSearches(10);
      setRecentSearches(updated);
      setSearchTerm(term);
      setShowSuggestions(false);
      onSearch?.(term);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSearch(suggestion);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSuggestions([]);
    setShowSuggestions(false);
    onSearch?.('');
  };

  return (
    <div className={`marketplace-search ${className}`}>
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={20} />
          <input
            ref={inputRef}
            type="text"
            placeholder={t('searchProducts')}
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="search-input"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="clear-search-btn"
              aria-label={t('clearSearch')}
            >
              ×
            </button>
          )}
        </div>

        {showSuggestions && (
          <div className="search-suggestions">
            {(suggestions.length > 0 ? suggestions : recentSearches).map((item, index) => (
              <button
                key={index}
                className="suggestion-item"
                onClick={() => handleSuggestionClick(item)}
              >
                <Search size={16} className="suggestion-icon" />
                <span>{item}</span>
              </button>
            ))}
            {suggestions.length === 0 && recentSearches.length > 0 && searchTerm === '' && (
              <div className="recent-searches-section">
                <div className="recent-searches-header">{t('recentSearches')}</div>
                {recentSearches.map((item, index) => (
                  <button
                    key={index}
                    className="suggestion-item recent"
                    onClick={() => handleSuggestionClick(item)}
                  >
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}