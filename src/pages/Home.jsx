import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Leaf,
  MapPin,
  PackageCheck,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Sprout,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import Button from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import marketHero from '../assets/organic-market-hero.svg';
import { applyProductImageFallback } from '../utils/productImageFallback';
import './Home.css';

const DEMO_MANDI_PRICES = [
  { cropKey: 'home.cropTomato', range: '₹22–36', value: 68 },
  { cropKey: 'home.cropOnion', range: '₹18–31', value: 54 },
  { cropKey: 'home.cropWheat', range: '₹26–34', value: 78 },
  { cropKey: 'home.cropBanana', range: '₹24–40', value: 86 },
];

const DEMO_FARMER_PROFILES = [
  { nameKey: 'home.growerOne', specialtyKey: 'home.growerOneSpecialty' },
  { nameKey: 'home.growerTwo', specialtyKey: 'home.growerTwoSpecialty' },
  { nameKey: 'home.growerThree', specialtyKey: 'home.growerThreeSpecialty' },
];

const WORKFLOW_STEPS = [
  {
    icon: Sprout,
    titleKey: 'home.workflowFarmerTitle',
    descriptionKey: 'home.workflowFarmerDescription',
  },
  {
    icon: Search,
    titleKey: 'home.workflowBuyerTitle',
    descriptionKey: 'home.workflowBuyerDescription',
  },
  {
    icon: ShoppingBag,
    titleKey: 'home.workflowPurchaseTitle',
    descriptionKey: 'home.workflowPurchaseDescription',
  },
  {
    icon: Truck,
    titleKey: 'home.workflowDeliveryTitle',
    descriptionKey: 'home.workflowDeliveryDescription',
  },
];

const DEMO_FEATURES = [
  {
    icon: TrendingUp,
    titleKey: 'home.demandTitle',
    descriptionKey: 'home.demandDescription',
  },
  {
    icon: BarChart3,
    titleKey: 'home.priceInsightsTitle',
    descriptionKey: 'home.priceInsightsDescription',
  },
  {
    icon: Leaf,
    titleKey: 'home.cropRecommendationsTitle',
    descriptionKey: 'home.cropRecommendationsDescription',
  },
];

const VALUE_PROPS = [
  {
    icon: Users,
    titleKey: 'home.farmerConnectionsTitle',
    descriptionKey: 'home.farmerConnectionsDescription',
  },
  {
    icon: CheckCircle2,
    titleKey: 'home.transparentPricingTitle',
    descriptionKey: 'home.transparentPricingDescription',
  },
  {
    icon: ShoppingCart,
    titleKey: 'home.fewerIntermediariesTitle',
    descriptionKey: 'home.fewerIntermediariesDescription',
  },
  {
    icon: Sparkles,
    titleKey: 'home.smarterAgricultureTitle',
    descriptionKey: 'home.smarterAgricultureDescription',
  },
];

const CATEGORY_TRANSLATION_KEYS = {
  Vegetables: 'home.categoryVegetables',
  Fruits: 'home.categoryFruits',
  Grains: 'home.categoryGrains',
  Pulses: 'home.categoryPulses',
  Spices: 'home.categorySpices',
  'Dairy Products': 'home.categoryDairy',
};

function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [addedId, setAddedId] = useState(null);
  const addFeedbackTimeout = useRef(null);
  const { products, loading } = useProducts();
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const location = useLocation();

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const searchableFields = [
        product.name,
        product.category,
        product.farmerName,
        product.farmerVillage,
        product.location,
      ];
      const matchesSearch =
        !query ||
        searchableFields.some((value) =>
          String(value || '').toLocaleLowerCase().includes(query)
        );
      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  const featuredProducts = filteredProducts.slice(0, 4);

  const demoStats = useMemo(() => {
    const farmerCount = new Set(
      products.map((product) => product.farmerName).filter(Boolean)
    ).size;
    const categoryCount = new Set(
      products.map((product) => product.category).filter(Boolean)
    ).size;

    return [
      { value: products.length, label: t('home.statProducts') },
      { value: farmerCount, label: t('home.statFarmers') },
      { value: categoryCount, label: t('home.statCategories') },
    ];
  }, [products, t]);

  useEffect(() => {
    if (!location.hash) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target) return;
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
      target.scrollIntoView({ behavior, block: 'start' });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.hash]);

  useEffect(
    () => () => {
      window.clearTimeout(addFeedbackTimeout.current);
    },
    []
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    document.getElementById('featured-grid')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setAddedId(product.id);
    window.clearTimeout(addFeedbackTimeout.current);
    addFeedbackTimeout.current = window.setTimeout(() => setAddedId(null), 1400);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="ks-home">
      <section className="ks-home__hero" aria-labelledby="ks-home-title">
        <div className="ks-home__hero-copy">
          <p className="ks-home__eyebrow">
            <Sprout size={15} aria-hidden="true" />
            {t('home.demoEyebrow')}
          </p>
          <h1 className="ks-home__hero-title" id="ks-home-title">
            {t('home.heroTitle')}
          </h1>
          <p className="ks-home__hero-description">{t('home.heroSubtitle')}</p>

          <div className="ks-home__hero-actions">
            <Link className="ks-home__button ks-home__button--primary" to="/marketplace">
              {t('home.exploreMarketplace')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              className="ks-home__button ks-home__button--secondary"
              to="/register?role=farmer"
            >
              <Sprout size={17} aria-hidden="true" /> {t('home.joinAsFarmer')}
            </Link>
          </div>

          <div className="ks-home__hero-note">
            <CheckCircle2 size={17} aria-hidden="true" />
            {t('home.demoPurchaseNote')}
          </div>

          <div className="ks-home__stats" aria-label={t('home.statsAria')}>
            {demoStats.map((stat, index) => (
              <div
                className="ks-home__stat"
                key={stat.label}
                style={{ '--stat-delay': `${index * 100}ms` }}
              >
                <strong>{stat.value.toLocaleString('en-IN')}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ks-home__hero-visual">
          <img
            className="ks-home__hero-image"
            src={marketHero}
            alt={t('home.heroImageAlt')}
            width="960"
            height="720"
            fetchPriority="high"
          />
          <div className="ks-home__visual-chip ks-home__visual-chip--top">
            <span className="ks-home__visual-icon">
              <Leaf size={17} aria-hidden="true" />
            </span>
            {t('home.grownWithCare')}
          </div>
          <div className="ks-home__visual-chip ks-home__visual-chip--bottom">
            <span className="ks-home__visual-icon">
              <MapPin size={17} aria-hidden="true" />
            </span>
            {t('home.directFarmDiscovery')}
          </div>
          <div className="ks-home__visual-caption">
            <span>{t('home.farmToFamily')}</span>
            <span>{t('home.demoPreview')}</span>
          </div>
        </div>
      </section>

      <section className="ks-home__trust-strip" aria-label={t('home.benefitsAria')}>
        <article className="ks-home__trust-item">
          <span className="ks-home__trust-icon"><Leaf size={21} aria-hidden="true" /></span>
          <div><strong>{t('home.benefitFreshTitle')}</strong><span>{t('home.benefitFreshText')}</span></div>
        </article>
        <article className="ks-home__trust-item">
          <span className="ks-home__trust-icon"><CheckCircle2 size={21} aria-hidden="true" /></span>
          <div><strong>{t('home.benefitDirectTitle')}</strong><span>{t('home.benefitDirectText')}</span></div>
        </article>
        <article className="ks-home__trust-item">
          <span className="ks-home__trust-icon"><PackageCheck size={21} aria-hidden="true" /></span>
          <div><strong>{t('home.benefitListingTitle')}</strong><span>{t('home.benefitListingText')}</span></div>
        </article>
        <article className="ks-home__trust-item">
          <span className="ks-home__trust-icon"><Truck size={21} aria-hidden="true" /></span>
          <div><strong>{t('home.benefitDeliveryTitle')}</strong><span>{t('home.benefitDeliveryText')}</span></div>
        </article>
      </section>

      <section className="ks-home__section ks-home__products" id="featured-products">
        <div className="ks-home__section-heading ks-home__section-heading--split">
          <div>
            <span className="ks-home__section-kicker">{t('home.catalogKicker')}</span>
            <h2>{t('home.featuredProducts')}</h2>
            <p>{t('home.catalogDescription')}</p>
          </div>
          <Link className="ks-home__text-link" to="/marketplace">
            {t('home.browseAllProducts')} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <form className="ks-home__product-tools" onSubmit={handleSearchSubmit}>
          <label className="ks-home__search">
            <Search size={18} aria-hidden="true" />
            <span className="ks-home__sr-only">{t('home.searchAria')}</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t('home.searchPlaceholder')}
            />
          </label>
          <Button type="submit" variant="primary">
            {t('common.search')}
          </Button>
        </form>

        <div
          className="ks-home__category-filters"
          role="group"
          aria-label={t('home.filterByCategory')}
        >
          {categories.map((category) => (
            <button
              className={`ks-home__filter-chip ${
                selectedCategory === category ? 'is-active' : ''
              }`}
              type="button"
              key={category}
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category === 'All'
                ? t('common.all')
                : t(CATEGORY_TRANSLATION_KEYS[category] || category)}
            </button>
          ))}
        </div>

        <p className="ks-home__results-count" aria-live="polite">
          {loading
            ? t('home.loadingCatalog')
            : t('home.matchingListings').replace(
                '{count}',
                filteredProducts.length.toLocaleString('en-IN')
              )}
        </p>

        {loading ? (
          <div className="ks-home__empty-state" role="status">
            <span className="ks-home__loading-spinner" aria-hidden="true" />
            {t('home.loadingProducts')}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="ks-home__empty-state" role="status">
            <PackageCheck size={30} aria-hidden="true" />
            <h3>{t('home.noMatchingProducts')}</h3>
            <p>{t('home.noResultsHelp')}</p>
            <Button variant="outline" onClick={resetFilters}>
              {t('home.clearFilters')}
            </Button>
          </div>
        ) : (
          <div className="ks-home__product-grid" id="featured-grid">
            {featuredProducts.map((product) => {
              const isAdded = addedId === product.id;
              const detailPath = `/product/${encodeURIComponent(product.id)}`;
              const price =
                product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0;
              const farmerName = product.farmerName || product.farmer || t('home.demoFarmer');
              const locationName = [product.farmerVillage, product.location]
                .filter(Boolean)
                .join(', ');

              return (
                <article className="ks-home__product-card" key={product.id}>
                  <Link
                    className="ks-home__product-image-link"
                    to={detailPath}
                    aria-label={t('home.viewProductDetails').replace('{product}', product.name)}
                  >
                    <img
                      className="ks-home__product-image"
                      src={product.image}
                      alt={product.name}
                      width="640"
                      height="420"
                      loading="lazy"
                      decoding="async"
                      onError={(event) =>
                        applyProductImageFallback(event, product.category, product.name)
                      }
                    />
                    <span className="ks-home__product-category">
                      {t(CATEGORY_TRANSLATION_KEYS[product.category] || product.category)}
                    </span>
                  </Link>
                  <div className="ks-home__product-content">
                    <div className="ks-home__product-title-row">
                      <h3>
                        <Link to={detailPath}>{product.name}</Link>
                      </h3>
                      <div className="ks-home__product-price">
                        ₹{Number(price).toLocaleString('en-IN')}
                        <span>
                          {!product.unit || product.unit.toLowerCase() === 'kg'
                            ? t('home.perKg')
                            : `/${product.unit}`}
                        </span>
                      </div>
                    </div>
                    <p className="ks-home__product-farmer">
                      <Sprout size={15} aria-hidden="true" />
                      {farmerName}
                    </p>
                    {locationName && (
                      <p className="ks-home__product-location">
                        <MapPin size={14} aria-hidden="true" />
                        {locationName}
                      </p>
                    )}
                    <div className="ks-home__product-actions">
                      <Button
                        variant="primary"
                        className="ks-home__cart-button"
                        onClick={() => handleAddToCart(product)}
                        aria-label={
                          isAdded
                            ? `${product.name} ${t('home.addedToCart')}`
                            : t('home.addProductToCart').replace('{product}', product.name)
                        }
                      >
                        {isAdded ? (
                          <>
                            <Check size={16} aria-hidden="true" />
                            {t('home.added')}
                          </>
                        ) : (
                          <>
                            <ShoppingCart size={16} aria-hidden="true" />
                            {t('home.addToCart')}
                          </>
                        )}
                      </Button>
                      <Link
                        className="ks-home__details-link"
                        to={detailPath}
                        aria-label={t('home.viewProductDetails').replace('{product}', product.name)}
                      >
                        {t('home.viewDetails')} <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="ks-home__section ks-home__workflow" id="how-it-works">
        <div className="ks-home__section-heading">
          <span className="ks-home__section-kicker">{t('home.workflowKicker')}</span>
          <h2>{t('home.workflowTitle')}</h2>
          <p>{t('home.workflowDescription')}</p>
        </div>
        <div className="ks-home__workflow-grid">
          {WORKFLOW_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <article className="ks-home__workflow-card" key={step.titleKey}>
                <div className="ks-home__workflow-icon">
                  <Icon size={23} aria-hidden="true" />
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3>{t(step.titleKey)}</h3>
                <p>{t(step.descriptionKey)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ks-home__section ks-home__insights" id="ai-insights">
        <div className="ks-home__section-heading">
          <span className="ks-home__section-kicker">{t('home.insightsKicker')}</span>
          <h2>{t('home.insightsTitle')}</h2>
          <p>{t('home.insightsDescription')}</p>
        </div>
        <div className="ks-home__feature-grid">
          {DEMO_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article className="ks-home__feature-card" key={feature.titleKey}>
                <div className="ks-home__feature-icon">
                  <Icon size={21} aria-hidden="true" />
                </div>
                <span className="ks-home__demo-badge">
                  <Sparkles size={13} aria-hidden="true" /> {t('home.demoInsight')}
                </span>
                <h3>{t(feature.titleKey)}</h3>
                <p>{t(feature.descriptionKey)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ks-home__section ks-home__why" id="why-kisansetu">
        <div className="ks-home__section-heading">
          <span className="ks-home__section-kicker">{t('home.whyKisanSetu')}</span>
          <h2>{t('home.whyTitle')}</h2>
          <p>{t('home.whyDescription')}</p>
        </div>
        <div className="ks-home__value-grid">
          {VALUE_PROPS.map((item) => {
            const Icon = item.icon;
            return (
              <article className="ks-home__value-card" key={item.titleKey}>
                <span className="ks-home__value-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3>{t(item.titleKey)}</h3>
                <p>{t(item.descriptionKey)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ks-home__section ks-home__stories" id="farmer-stories">
        <div className="ks-home__section-heading">
          <span className="ks-home__section-kicker">{t('home.profilesKicker')}</span>
          <h2>{t('home.profilesTitle')}</h2>
          <p>{t('home.profilesDescription')}</p>
        </div>
        <div className="ks-home__stories-grid">
          {DEMO_FARMER_PROFILES.map((profile, index) => (
            <article className="ks-home__story-card" key={profile.nameKey}>
              <div className={`ks-home__story-avatar ks-home__story-avatar--${index + 1}`}>
                <Sprout size={23} aria-hidden="true" />
              </div>
              <div>
                <span className="ks-home__profile-label">{t('home.fictionalProfile')}</span>
                <h3>{t(profile.nameKey)}</h3>
                <p>{t(profile.specialtyKey)}</p>
                <span className="ks-home__profile-region">{t('home.illustrativeProfile')}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ks-home__section ks-home__mandi" id="mandi-prices">
        <div className="ks-home__mandi-panel">
          <div className="ks-home__mandi-copy">
            <span className="ks-home__section-kicker">{t('home.mandiKicker')}</span>
            <h2>{t('home.mandiTitle')}</h2>
            <p>{t('home.mandiDescription')}</p>
            <Link className="ks-home__button ks-home__button--primary" to="/marketplace">
              {t('home.exploreListings')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div
            className="ks-home__mandi-list"
            aria-label={t('home.mandiComparisons')}
          >
            {DEMO_MANDI_PRICES.map((item) => (
              <div className="ks-home__mandi-row" key={item.cropKey}>
                <div className="ks-home__mandi-row-top">
                  <span>{t(item.cropKey)}</span>
                  <strong>{item.range}<small>{t('home.perKg')}</small></strong>
                </div>
                <div
                  className="ks-home__mandi-track"
                  role="img"
                  aria-label={`${t(item.cropKey)}: ${t('home.mandiSampleRange')} ${item.range} ${t('home.perKilogram')}`}
                >
                  <span style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
            <p className="ks-home__mandi-disclaimer">
              {t('home.mandiDisclaimer')}
            </p>
          </div>
        </div>
      </section>

      <section className="ks-home__final-cta">
        <div>
          <span className="ks-home__section-kicker">{t('home.finalKicker')}</span>
          <h2>{t('home.finalTitle')}</h2>
          <p>{t('home.finalDescription')}</p>
        </div>
        <div className="ks-home__final-actions">
          <Link className="ks-home__button ks-home__button--light" to="/marketplace">
            {t('home.exploreMarketplace')} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            className="ks-home__button ks-home__button--outline-light"
            to="/register?role=farmer"
          >
            {t('home.joinAsFarmer')}
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
