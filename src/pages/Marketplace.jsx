import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Grid2X2,
  Heart,
  List,
  SlidersHorizontal,
  Sprout,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotifications } from '../context/NotificationContext';
import { useProducts } from '../context/ProductContext';
import { LocationProvider, useLocation as useFarmLocation } from '../context/LocationContext';
import { MarketplaceSearch } from '../components/marketplace/MarketplaceSearch';
import MarketplaceFilterSidebar from '../components/marketplace/MarketplaceFilterSidebar';
import { ActiveFilterChips } from '../components/marketplace/ActiveFilterChips';
import { SortDropdown } from '../components/marketplace/SortDropdown';
import { LocationSelector } from '../components/marketplace/LocationSelector';
import { NearbyFarmers } from '../components/marketplace/NearbyFarmers';
import { ProductDiscoverySection } from '../components/marketplace/ProductDiscoverySection';
import { ProductCard } from '../components/marketplace/ProductCard';
import RecentlyViewed from '../components/product/RecentlyViewed';
import { searchProducts } from '../utils/searchProducts';
import { isMarketplaceProductVisible } from '../utils/productVisibility';
import { applyProductImageFallback } from '../utils/productImageFallback';
import { filterProducts, getAvailableCategories } from '../utils/filterProducts';
import { getPaginatedProducts, sortProducts } from '../utils/sortProducts';
import { getLocationDisplayString, matchFarmerLocation } from '../utils/locationMatcher';
import './Marketplace.css';
import '../components/marketplace/MarketplaceSearch.css';
import '../components/marketplace/ActiveFilterChips.css';
import '../components/marketplace/SortDropdown.css';
import '../components/marketplace/LocationSelector.css';
import '../components/marketplace/NearbyFarmers.css';
import '../components/marketplace/ProductDiscoverySection.css';
import '../components/marketplace/ProductCard.css';
import '../components/marketplace/MarketplaceEmptyState.css';

const PAGE_SIZE = 12;
const MAX_COMPARE = 4;

const CATEGORY_KEYS = {
  Vegetables: 'vegetables',
  Fruits: 'fruits',
  Grains: 'grains',
  Pulses: 'pulses',
  Spices: 'spices',
  'Dairy Products': 'dairy',
};

function MarketplaceContent() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { products, loading } = useProducts();
  const marketplaceProducts = useMemo(
    () => products.filter(isMarketplaceProductVisible),
    [products]
  );
  const { addToCart } = useCart();
  const { items: wishlistItems, isInWishlist, toggleWishlist } = useWishlist();
  const { addNotification } = useNotifications();
  const { location, setLocation, clearLocation, hasLocation } = useFarmLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [searchResetKey, setSearchResetKey] = useState(0);
  const handledProductQuery = useRef(null);

  const locationDisplay = location ? getLocationDisplayString(location) : null;
  const categories = useMemo(
    () => getAvailableCategories(marketplaceProducts).filter((category) => category !== 'All'),
    [marketplaceProducts]
  );

  const processedProducts = useMemo(() => {
    let result = marketplaceProducts;
    if (searchQuery.trim()) result = searchProducts(result, searchQuery);
    result = filterProducts(result, activeFilters, location);
    return sortProducts(result, sortBy, location);
  }, [marketplaceProducts, searchQuery, activeFilters, sortBy, location]);

  const {
    items: paginatedProducts,
    totalPages,
    totalItems,
  } = useMemo(
    () => getPaginatedProducts(
      processedProducts,
      Math.min(currentPage, Math.max(1, Math.ceil(processedProducts.length / PAGE_SIZE))),
      PAGE_SIZE
    ),
    [processedProducts, currentPage]
  );
  const displayPage = Math.min(currentPage, Math.max(1, totalPages));

  useEffect(() => {
    const query = searchParams.get('search') || '';
    if (!query) return;
    setSearchQuery(query);
    setSearchResetKey((key) => key + 1);
  }, [searchParams]);

  const compareProducts = useMemo(
    () => compareIds.map((id) => marketplaceProducts.find((product) => product.id === id)).filter(Boolean),
    [compareIds, marketplaceProducts]
  );

  const nearbyFarmersProducts = useMemo(() => {
    if (!location) return [];
    return marketplaceProducts.filter((product) => {
      if (!product.farmerName || !product.location) return false;
      return matchFarmerLocation(product.location, location) ||
        (location.district && product.farmerVillage === location.district);
    });
  }, [marketplaceProducts, location]);

  const discoverySections = useMemo(() => {
    if (!marketplaceProducts.length) return [];
    const sections = [];
    if (location && nearbyFarmersProducts.length) {
      sections.push({
        key: 'popularNearYou',
        title: t('marketplace.popularNearYou'),
        products: [...nearbyFarmersProducts]
          .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
          .slice(0, 8),
      });
    }
    sections.push(
      {
        key: 'freshArrivals',
        title: t('marketplace.freshArrivals'),
        products: [...marketplaceProducts]
          .sort((a, b) => new Date(b.harvestDate || 0) - new Date(a.harvestDate || 0))
          .slice(0, 8),
      },
      {
        key: 'bestRated',
        title: t('marketplace.bestRated'),
        products: [...marketplaceProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8),
      },
      {
        key: 'recentlyAdded',
        title: t('marketplace.recentlyAdded'),
        products: [...marketplaceProducts].sort((a, b) => (b.id || '').localeCompare(a.id || '')).slice(0, 8),
      }
    );
    return sections;
  }, [marketplaceProducts, location, nearbyFarmersProducts, t]);

  useEffect(() => {
    if (!showFilters) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setShowFilters(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showFilters]);

  useEffect(() => {
    const productId = searchParams.get('product');
    if (!productId || loading || handledProductQuery.current === productId) return;
    handledProductQuery.current = productId;
    const product = marketplaceProducts.find((item) => item.id === productId);
    if (product) {
      navigate(`/product/${encodeURIComponent(product.id)}`, { replace: true });
    } else if (products.length > 0) {
      addNotification({
        title: t('marketplace.productNotFound'),
        message: t('marketplace.productNotFoundMessage'),
        type: 'warning',
      });
    }
  }, [searchParams, marketplaceProducts, products.length, loading, navigate, addNotification, t]);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  }, []);

  const handleFilterChange = useCallback((filters) => {
    setActiveFilters(filters);
    setCurrentPage(1);
  }, []);

  const handleSortChange = useCallback((value) => {
    setSortBy(value);
    setCurrentPage(1);
  }, []);

  const handleLocationSelect = useCallback((value) => {
    setLocation(value);
    setCurrentPage(1);
  }, [setLocation]);

  const handleLocationClear = useCallback(() => {
    clearLocation();
    setCurrentPage(1);
  }, [clearLocation]);

  const handleClearFilter = useCallback((key) => {
    setActiveFilters((previous) => {
      const next = { ...previous };
      if (key === 'price') {
        delete next.priceMin;
        delete next.priceMax;
      } else {
        delete next[key];
      }
      return next;
    });
  }, []);

  const handleCategorySelect = (category) => {
    const next = { ...activeFilters };
    if (!category) delete next.category;
    else next.category = category;
    handleFilterChange(next);
  };

  const handleAddToCart = useCallback((product, quantity = 1, options = {}) => {
    const added = addToCart(product, quantity, options);
    if (!added) {
      addNotification({
        title: t('marketplace.outOfStock'),
        message: product.name,
        type: 'warning',
      });
      return;
    }
    addNotification({
      title: t('marketplace.addedToCart'),
      message: `${product.name} × ${quantity}`,
      type: 'success',
    });
  }, [addToCart, addNotification, t]);

  const handleToggleWishlist = useCallback((product) => {
    const wasSaved = isInWishlist(product.id);
    toggleWishlist(product);
    addNotification({
      title: wasSaved ? t('marketplace.removedFromWishlist') : t('marketplace.addedToWishlist'),
      message: product.name,
      type: wasSaved ? 'info' : 'wishlist',
    });
  }, [isInWishlist, toggleWishlist, addNotification, t]);

  const toggleCompare = useCallback((product) => {
    if (compareIds.includes(product.id)) {
      setCompareIds(compareIds.filter((id) => id !== product.id));
      return;
    }
    if (compareIds.length >= MAX_COMPARE) {
      addNotification({
        title: t('marketplace.compareLimitTitle'),
        message: t('marketplace.compareLimitMessage'),
        type: 'warning',
      });
      return;
    }
    setCompareIds([...compareIds, product.id]);
  }, [compareIds, addNotification, t]);

  const clearAll = () => {
    setSearchQuery('');
    setActiveFilters({});
    setSortBy('relevance');
    clearLocation();
    setSearchResetKey((key) => key + 1);
  };

  return (
    <section className="marketplace-section ks-marketplace">
      <div className="marketplace-container ks-marketplace__container">
        <header className="ks-marketplace__header">
          <div className="ks-marketplace__heading-copy">
            <div className="ks-marketplace__breadcrumbs">
              <Link to="/">{t('common.home')}</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span>{t('marketplace.title')}</span>
            </div>
            <h1 className="marketplace-title">{t('marketplace.title')}</h1>
            <p className="marketplace-description">
              {locationDisplay
                ? `${t('marketplace.subtitle')} · ${t('marketplace.yourLocation')}: ${locationDisplay}`
                : t('marketplace.subtitle')}
            </p>
          </div>
          <div className="ks-marketplace__header-stats" aria-label={t('marketplace.catalogSummary')}>
            <Sprout size={20} aria-hidden="true" />
            <span><strong>{marketplaceProducts.length}</strong> {t('marketplace.farmListings')}</span>
          </div>
        </header>

        <div className="ks-marketplace__search-row">
          <MarketplaceSearch
            key={searchResetKey}
            products={marketplaceProducts}
            onSearch={handleSearch}
            initialValue={searchParams.get('search') || ''}
            placeholder={t('marketplace.searchProducts')}
          />
          <Link className="ks-marketplace__wishlist-link" to="/customer-dashboard/wishlist">
            <Heart size={17} aria-hidden="true" />
            {t('common.wishlist')}
            {wishlistItems.length > 0 && <span>{wishlistItems.length}</span>}
          </Link>
        </div>

        <section className="ks-marketplace__category-strip" aria-label={t('marketplace.filterByCategory')}>
          <button
            type="button"
            className={`ks-marketplace__category-chip ${!activeFilters.category ? 'active' : ''}`}
            onClick={() => handleCategorySelect('')}
          >
            {t('common.all')}
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={`ks-marketplace__category-chip ${activeFilters.category === category ? 'active' : ''}`}
              onClick={() => handleCategorySelect(category)}
            >
              {t(`marketplace.${CATEGORY_KEYS[category] || category}`)}
            </button>
          ))}
        </section>

        <LocationSelector
          userLocation={location}
          onLocationSelect={handleLocationSelect}
          onClearLocation={handleLocationClear}
          className="location-selector-inline"
        />

        <div className="ks-marketplace__browser">
          <MarketplaceFilterSidebar
            products={marketplaceProducts}
            activeFilters={activeFilters}
            onFilterChange={handleFilterChange}
          />

          <div className="ks-marketplace__results" aria-label={t('marketplace.productsFound')}>
            <div className="ks-marketplace__toolbar">
              <div className="ks-marketplace__result-count">
                <strong>{totalItems.toLocaleString('en-IN')}</strong>
                <span>{t('marketplace.productsFound')}</span>
              </div>
              <button
                type="button"
                className="ks-marketplace__mobile-filter"
                onClick={() => setShowFilters(true)}
                aria-expanded={showFilters}
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
                {t('marketplace.filters')}
                {Object.keys(activeFilters).length > 0 && <span>{Object.keys(activeFilters).length}</span>}
              </button>
              <SortDropdown sortBy={sortBy} onSortChange={handleSortChange} />
              <div className="ks-marketplace__view-switch" role="group" aria-label={t('marketplace.viewMode')}>
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                  aria-label={t('marketplace.gridView')}
                  aria-pressed={viewMode === 'grid'}
                >
                  <Grid2X2 size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'active' : ''}
                  onClick={() => setViewMode('list')}
                  aria-label={t('marketplace.listView')}
                  aria-pressed={viewMode === 'list'}
                >
                  <List size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <ActiveFilterChips
              activeFilters={activeFilters}
              onClearFilter={handleClearFilter}
              activeFilterCount={Object.keys(activeFilters).length}
            />

            {loading ? (
              <div className="ks-marketplace__state" role="status">{t('loading')}…</div>
            ) : paginatedProducts.length === 0 ? (
              <div className="ks-marketplace__empty">
                <div className="ks-marketplace__empty-icon"><Sprout size={28} aria-hidden="true" /></div>
                <h2>{t('marketplace.noProductsFound')}</h2>
                <p>{t('marketplace.noResultsTry')}</p>
                <button type="button" className="ks-marketplace__primary-button" onClick={clearAll}>
                  {t('marketplace.clearAllFilters')}
                </button>
              </div>
            ) : (
              <div className={`products-container ${viewMode} ks-marketplace__product-grid`}>
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    inWishlist={isInWishlist}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    isComparing={compareIds.includes(product.id)}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav className="pagination ks-marketplace__pagination" aria-label={t('marketplace.productPages')}>
                <button type="button" className="pagination-btn" onClick={() => setCurrentPage(1)} disabled={displayPage === 1} aria-label={t('marketplace.firstPage')}>
                  <ChevronsLeft size={17} aria-hidden="true" />
                </button>
                <button type="button" className="pagination-btn" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={displayPage === 1} aria-label={t('marketplace.previousPage')}>
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                <span className="ks-marketplace__page-label">
                  {t('marketplace.pageOf')
                    .replace('{page}', String(displayPage))
                    .replace('{total}', String(totalPages))}
                </span>
                <button type="button" className="pagination-btn" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={displayPage === totalPages} aria-label={t('marketplace.nextPage')}>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
                <button type="button" className="pagination-btn" onClick={() => setCurrentPage(totalPages)} disabled={displayPage === totalPages} aria-label={t('marketplace.lastPage')}>
                  <ChevronsRight size={17} aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        </div>

        {hasLocation && nearbyFarmersProducts.length > 0 && (
          <section className="ks-marketplace__discovery">
            <NearbyFarmers
              products={nearbyFarmersProducts}
              userLocation={location}
              onProductClick={(product) => navigate(`/product/${encodeURIComponent(product.id)}`)}
            />
          </section>
        )}

        <section className="ks-marketplace__discovery" aria-label={t('marketplace.productDiscovery')}>
          {discoverySections.map((section) => (
            <ProductDiscoverySection
              key={section.key}
              title={section.title}
              products={section.products}
              onProductClick={(product) => navigate(`/product/${encodeURIComponent(product.id)}`)}
              inWishlist={isInWishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          ))}
        </section>

        <RecentlyViewed currentProductId={null} />

        <AnimatePresence>
          {showFilters && (
            <motion.div
              className="ks-marketplace__drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilters(false)}
            >
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.22 }}
                role="dialog"
                aria-modal="true"
                aria-label={t('marketplace.filters')}
                tabIndex={-1}
                onClick={(event) => event.stopPropagation()}
              >
                <MarketplaceFilterSidebar
                  products={marketplaceProducts}
                  activeFilters={activeFilters}
                  onFilterChange={handleFilterChange}
                  onClose={() => setShowFilters(false)}
                  mobile
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {compareIds.length > 0 && (
          <div className="ks-marketplace__compare-bar" role="region" aria-label={t('marketplace.compareProducts')}>
            <div className="ks-marketplace__compare-summary">
              <BarChart3 size={19} aria-hidden="true" />
              <strong>{compareIds.length} / {MAX_COMPARE}</strong>
              <span>{t('marketplace.productsSelected')}</span>
            </div>
            <div className="ks-marketplace__compare-actions">
              <button type="button" className="ks-marketplace__compare-clear" onClick={() => setCompareIds([])}>
                {t('marketplace.clearCompare')}
              </button>
              <button type="button" className="ks-marketplace__primary-button" onClick={() => setShowCompare(true)} disabled={compareIds.length < 2}>
                {t('marketplace.compareNow')}
              </button>
            </div>
          </div>
        )}

        <AnimatePresence>
          {showCompare && (
            <CompareDialog
              products={compareProducts}
              onClose={() => setShowCompare(false)}
              onRemove={(id) => {
                setCompareIds((previous) => previous.filter((itemId) => itemId !== id));
                if (compareIds.length <= 2) setShowCompare(false);
              }}
              t={t}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function CompareDialog({ products, onClose, onRemove, t }) {
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const rows = [
    { key: 'category', label: t('marketplace.category'), value: (product) => t(`marketplace.${CATEGORY_KEYS[product.category] || product.category}`) },
    { key: 'price', label: t('marketplace.priceRange'), value: (product) => `₹${product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0}/${product.unit || 'kg'}` },
    { key: 'farmer', label: t('marketplace.farmer'), value: (product) => product.farmerName || t('marketplace.farmer') },
    { key: 'location', label: t('marketplace.location'), value: (product) => [product.farmerVillage, product.location].filter(Boolean).join(', ') || '—' },
    { key: 'availability', label: t('marketplace.availability'), value: (product) => product.availability || product.status || t('marketplace.available') },
    { key: 'rating', label: t('marketplace.rating'), value: (product) => product.rating ? `${product.rating} / 5` : t('marketplace.notRated') },
  ];

  return (
    <motion.div
      className="ks-marketplace__compare-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="ks-marketplace__compare-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="marketplace-compare-title"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <span>{t('marketplace.compareProducts')}</span>
            <h2 id="marketplace-compare-title">{t('marketplace.compareTitle')}</h2>
          </div>
          <button type="button" className="ks-marketplace__icon-button" onClick={onClose} aria-label={t('marketplace.closeFilters')}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="ks-marketplace__compare-table-wrap">
          <table className="ks-marketplace__compare-table">
            <thead>
              <tr>
                <th scope="col">{t('marketplace.comparison')}</th>
                {products.map((product) => (
                  <th scope="col" key={product.id}>
                    <Link to={`/product/${encodeURIComponent(product.id)}`}>
                      <img
                        className="ks-marketplace__compare-image"
                        src={product.image}
                        alt=""
                        loading="lazy"
                        onError={(event) => applyProductImageFallback(event, product.category, product.name)}
                      />
                      <span>{product.name}</span>
                    </Link>
                    <button type="button" onClick={() => onRemove(product.id)} aria-label={`${t('marketplace.removeCompare')} ${product.name}`}>
                      <X size={15} aria-hidden="true" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{row.label}</th>
                  {products.map((product) => <td key={product.id}>{row.value(product)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>
    </motion.div>
  );
}

export default function MarketplacePage() {
  return (
    <LocationProvider>
      <MarketplaceContent />
    </LocationProvider>
  );
}
