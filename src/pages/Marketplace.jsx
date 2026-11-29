import { motion, AnimatePresence } from 'framer-motion';
import { useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Grid,
  List,
} from 'lucide-react';
import { LocationProvider, useLocation } from '../context/LocationContext';
import { useLanguage } from '../context/LanguageContext';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import { NotificationContext } from '../context/NotificationContext';

import { MarketplaceSearch } from '../components/marketplace/MarketplaceSearch';
import { AdvancedFilters } from '../components/marketplace/AdvancedFilters';
import { ActiveFilterChips } from '../components/marketplace/ActiveFilterChips';
import { SortDropdown } from '../components/marketplace/SortDropdown';
import { LocationSelector } from '../components/marketplace/LocationSelector';
import { NearbyFarmers } from '../components/marketplace/NearbyFarmers';
import { ProductDiscoverySection } from '../components/marketplace/ProductDiscoverySection';
import { MarketplaceEmptyState } from '../components/marketplace/MarketplaceEmptyState';
import { ProductCard } from '../components/marketplace/ProductCard';

import { ProductContext } from '../context/ProductContext';
import { searchProducts } from '../utils/searchProducts';
import { filterProducts } from '../utils/filterProducts';
import { sortProducts } from '../utils/sortProducts';
import { getPaginatedProducts } from '../utils/sortProducts';
import { matchFarmerLocation, getLocationDisplayString } from '../utils/locationMatcher';

import './Marketplace.css';
import '../components/marketplace/MarketplaceFilters.css';
import '../components/marketplace/MarketplaceSearch.css';
import '../components/marketplace/NearbyFarmers.css';
import '../components/marketplace/ProductDiscoverySection.css';
import '../components/marketplace/ActiveFilterChips.css';
import '../components/marketplace/SortDropdown.css';
import '../components/marketplace/LocationSelector.css';
import '../components/marketplace/ProductCard.css';
import '../components/marketplace/MarketplaceEmptyState.css';

function MarketplaceContent() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { products, setProducts, loading } = useContext(ProductContext) || {};
  const { items: cartItems, setItems: setCartItems, totalItems } = useContext(CartContext);
  const { items: wishlistItems, isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { addNotification } = useContext(NotificationContext);
  const { location, setLocation, clearLocation, hasLocation } = useLocation();

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // UI state
  const [showFilters, setShowFilters] = useState(false);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Search history for suggestions
  const [searchSuggestions, setSearchSuggestions] = useState([]);

  // Derive current location display string for title
  const locationDisplay = useMemo(() => {
    return location ? getLocationDisplayString(location) : null;
  }, [location]);

  // Search options
  const searchOptions = useMemo(() => {
    return {
      query: searchQuery,
      filters: activeFilters,
    };
  }, [searchQuery, activeFilters]);

  // Filtered and sorted products
  const processedProducts = useMemo(() => {
    let result = [...products];

    // Apply search
    if (searchQuery) {
      result = searchProducts(result, searchQuery);
    }

    // Apply filters
    result = filterProducts(result, activeFilters, location);

    // Apply sorting with location context
    result = sortProducts(result, sortBy, location);

    return result;
  }, [products, searchQuery, activeFilters, sortBy, location]);

  // Paginated products
  const {
    items: paginatedProducts,
    totalPages,
    totalItems: totalPaginatedProducts,
    currentPage: currentPageIndex,
  } = useMemo(() => {
    return getPaginatedProducts(processedProducts, currentPage, itemsPerPage);
  }, [processedProducts, currentPage]);

  // Nearby farmers products
  const nearbyFarmersProducts = useMemo(() => {
    if (!location) return [];

    return products.filter(product => {
      if (!product.farmerName || !product.location) return false;
      return matchFarmerLocation(product.location, location) ||
             (location.district && product.farmerVillage === location.district);
    });
  }, [products, location]);

  // Product discovery sections
  const productSections = useMemo(() => {
    if (!products || products.length === 0) return [];

    const sections = [];

    // Popular near you (based on location)
    if (location && nearbyFarmersProducts.length > 0) {
      const popularNearYou = nearbyFarmersProducts
        .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
        .slice(0, 8);
      if (popularNearYou.length > 0) {
        sections.push({
          key: 'popularNearYou',
          title: t('popularNearYou'),
          products: popularNearYou,
        });
      }
    }

    // Fresh arrivals
    const freshArrivals = [...products]
      .sort((a, b) => {
        const dateA = a.harvestDate ? new Date(a.harvestDate).getTime() : 0;
        const dateB = b.harvestDate ? new Date(b.harvestDate).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 8);
    sections.push({
      key: 'freshArrivals',
      title: t('freshArrivals'),
      products: freshArrivals,
    });

    // Best rated
    const bestRated = [...products]
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 8);
    sections.push({
      key: 'bestRated',
      title: t('bestRated'),
      products: bestRated,
    });

    // Recently added
    const recentlyAdded = [...products]
      .sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    sections.push({
      key: 'recentlyAdded',
      title: t('recentlyAdded'),
      products: recentlyAdded.slice(0, 8),
    });

    return sections;
  }, [products, location, nearbyFarmersProducts, t]);

  // Event handlers
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  }, []);

  const handleFilterChange = useCallback((filters) => {
    setActiveFilters(filters);
    setCurrentPage(1);
  }, []);

  const handleClearFilter = useCallback((key) => {
    setActiveFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  }, []);

  const handleSortChange = useCallback((sortValue) => {
    setSortBy(sortValue);
    setCurrentPage(1);
  }, []);

  const handleLocationSelect = useCallback((newLocation) => {
    setLocation(newLocation);
  }, [setLocation]);

  const handleClearLocation = useCallback(() => {
    clearLocation();
  }, [clearLocation]);

  const handleProductClick = useCallback((product) => {
    if (user) {
      navigate(`/product/${product.id}`);
    } else {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleAddToCart = useCallback((product) => {
    const alreadyInCart = cartItems.some((item) => item.id === product.id);

    if (alreadyInCart) {
      addNotification({
        title: 'Already in Cart',
        message: `${product.name} is already in your cart`,
        type: 'warning',
      });
      return;
    }

    const cartItem = {
      id: product.id,
      name: product.name,
      price: product.pricePerUnit || product.pricePerKg,
      quantity: 1,
      farmerName: product.farmerName,
      image: product.image,
    };

    setCartItems((prev) => [...prev, cartItem]);
    addNotification({
      title: 'Added to Cart',
      message: `${product.name} added to cart`,
      type: 'success',
    });
  }, [cartItems, setCartItems, addNotification]);

  const handleToggleWishlist = useCallback((product) => {
    toggleWishlist(product);
    addNotification({
      title: isInWishlist(product.id) ? 'Removed from Wishlist' : 'Added to Wishlist',
      message: product.name,
      type: isInWishlist(product.id) ? 'info' : 'success',
    });
  }, [isInWishlist, toggleWishlist, addNotification]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeFilters, sortBy, location]);

  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  return (
    <section className="marketplace-section">
      <div className="marketplace-container">
        <motion.header
          className="marketplace-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="marketplace-header-content">
            <motion.h1 className="marketplace-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              KisanSetu {t('marketplace.title')}
            </motion.h1>
            <motion.p
              className="marketplace-description"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {locationDisplay
                ? `${t('marketplace.subtitle')} • ${t('marketplace.yourLocation')}: ${locationDisplay}`
                : t('marketplace.subtitle')}
            </motion.p>
          </div>
        </motion.header>

        {/* Location Selector */}
        <LocationSelector
          userLocation={location}
          onLocationSelect={handleLocationSelect}
          onClearLocation={handleClearLocation}
          className="location-selector-inline"
        />

        {/* Search Section */}
        <section className="search-section">
          <MarketplaceSearch
            onSearch={handleSearch}
            placeholder={t('marketplace.searchProducts')}
          />
        </section>

        {/* Active Filter Chips */}
        <ActiveFilterChips
          activeFilters={activeFilters}
          onClearFilter={handleClearFilter}
          activeFilterCount={Object.keys(activeFilters).length}
        />

        {/* Toolbar */}
        <div className="marketplace-toolbar">
          <button
            className={`view-toggle ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
          >
            <Grid size={18} />
          </button>
          <button
            className={`view-toggle ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            aria-label="List view"
          >
            <List size={18} />
          </button>

          <button
            className="filters-toggle"
            onClick={() => setShowFilters(true)}
            aria-expanded={showFilters}
          >
            {t('marketplace.filters')}
            <ChevronRight size={18} />
          </button>

          <SortDropdown
            sortBy={sortBy}
            onSortChange={handleSortChange}
          />
        </div>

        {/* Results Info */}
        <div className="results-info">
          <span>
            {totalPaginatedProducts} {t('marketplace.productsFound')}
          </span>
          {totalPages > 1 && (
            <span>
              Page {currentPage} of {totalPages}
            </span>
          )}
        </div>

        {/* Products Content */}
        <AnimatePresence>
          {loading ? (
            <div className="loading-state">{t('loading')}...</div>
          ) : paginatedProducts.length === 0 ? (
            <MarketplaceEmptyState
              type={searchQuery || hasActiveFilters ? 'noSearch' : 'noProducts'}
              onClearSearch={() => {
                setSearchQuery('');
                setActiveFilters({});
              }}
              onClearFilters={() => setActiveFilters({})}
              onOpenFilters={() => setShowFilters(true)}
            />
          ) : (
            <motion.div
              className={`products-container ${viewMode}`}
              key={currentPage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {paginatedProducts.map((product, index) => (
                <motion.div
                  key={product.id || product.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (index % 4) * 0.05 }}
                >
                  <ProductCard
                    product={product}
                    inWishlist={isInWishlist}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    onClick={() => handleProductClick(product)}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.nav
            className="pagination"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            aria-label="Product pages"
          >
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              aria-label="First page"
            >
              <ChevronsLeft size={18} />
            </button>
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="pagination-pages">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={page}
                      className={`pagination-page ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                      aria-label={`Page ${page}`}
                      aria-current={currentPage === page ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  );
                }
                if (
                  (page === currentPage - 2 && currentPage > 3) ||
                  (page === currentPage + 2 && currentPage < totalPages - 2)
                ) {
                  return <span key={`ellipsis-${page}`} className="pagination-ellipsis">…</span>;
                }
                return null;
              })}
            </div>

            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              aria-label="Last page"
            >
              <ChevronsRight size={18} />
            </button>
          </motion.nav>
        )}

        {/* Advanced Filters Modal */}
        <AnimatePresence>
          {showFilters && (
            <div className="filters-overlay" onClick={() => setShowFilters(false)}>
              <div
                className="filters-modal"
                onClick={e => e.stopPropagation()}
              >
                <AdvancedFilters
                  products={products}
                  activeFilters={activeFilters}
                  onFilterChange={handleFilterChange}
                  onClose={() => setShowFilters(false)}
                />
              </div>
            </div>
          )}
        </AnimatePresence>

        {/* Nearby Farmers Section - Only shown when location is set */}
        {hasLocation && nearbyFarmersProducts.length > 0 && (
          <section className="nearby-section">
            <NearbyFarmers
              products={nearbyFarmersProducts}
              userLocation={location}
              onProductClick={handleProductClick}
            />
          </section>
        )}

        {/* Product Discovery Sections */}
        <section className="discovery-sections">
          {productSections.map(section => (
            <ProductDiscoverySection
              key={section.key}
              title={section.title}
              products={section.products}
              onProductClick={handleProductClick}
              inWishlist={isInWishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          ))}
        </section>
      </div>
    </section>
  );
}

function MarketplacePage() {
  return (
    <LocationProvider>
      <MarketplaceContent />
    </LocationProvider>
  );
}

export default MarketplacePage;