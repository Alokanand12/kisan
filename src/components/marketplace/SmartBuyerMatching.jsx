import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Handshake,
  MapPin,
  MessageSquareText,
  Package,
  Search,
  Send,
  ShieldAlert,
  ShoppingBasket,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductContext';
import { useWishlist } from '../../context/WishlistContext';
import { SAMPLE_BUYER_REQUIREMENTS } from '../../data/ai/buyerRequirements';
import { getFarmerProducts } from '../../utils/farmerDashboardData';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import { getAllDemandRecords } from '../../services/demandForecastDataService';
import { getBestModelForecastForCrop } from '../../utils/forecastModels';
import { MarketplaceSearch } from './MarketplaceSearch';
import { ProductCard } from './ProductCard';
import {
  createMatchingInquiry,
  getMatchingProducts,
  MATCHING_INQUIRIES_UPDATED_EVENT,
  readMatchingInquiries,
  saveMatchingInquiries,
} from '../../services/smartBuyerMatching';
import './MarketplaceSearch.css';
import './ProductCard.css';
import './SmartBuyerMatching.css';

const INQUIRY_STATUSES = ['new', 'reviewing', 'accepted', 'declined'];
const MINIMUM_SCORE_OPTIONS = [0, 50, 70];
const CROP_ID_BY_NAME = {
  tomato: 'crop-tomato',
  onion: 'crop-onion',
  potato: 'crop-potato',
  wheat: 'crop-wheat',
  rice: 'crop-rice',
  soybean: 'crop-soybean',
  maize: 'crop-maize',
};

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function getInquiryIdentity(user) {
  return String(user?.id || user?.email || user?.fullName || user?.name || '');
}

function MatchScore({ score }) {
  const label = score >= 80 ? 'Strong fit' : score >= 60 ? 'Good fit' : 'Partial fit';
  return (
    <span className={`sbm-score ${score >= 80 ? 'sbm-score--strong' : score >= 60 ? 'sbm-score--good' : ''}`}>
      {score}% · {label}
    </span>
  );
}

function InquiryComposer({ product, requirement, recipientName, isFarmer, onClose, onSubmit }) {
  const stock = Number(product.quantity ?? product.stock ?? 0);
  const defaultQuantity = Math.max(1, Math.min(Number(requirement.quantity) || 1, stock || 1));
  const [quantity, setQuantity] = useState(defaultQuantity);
  const [offerPrice, setOfferPrice] = useState(
    Number(product.pricePerUnit ?? product.price ?? product.pricePerKg ?? requirement.expectedPrice) || 0
  );
  const [message, setMessage] = useState(isFarmer
    ? `Hello ${recipientName}, I can supply ${product.name}. Please let me know if you would like to discuss this offer.`
    : `Hello ${recipientName}, I am interested in ${product.name}. Please confirm availability and delivery details.`);

  const submit = (event) => {
    event.preventDefault();
    onSubmit({ quantity, offerPrice, message });
  };

  return (
    <div className="sbm-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="sbm-modal" role="dialog" aria-modal="true" aria-labelledby="sbm-inquiry-title">
        <div className="sbm-modal__header">
          <div>
            <span className="sbm-eyebrow">LOCAL DEMO INQUIRY</span>
            <h2 id="sbm-inquiry-title">Contact {recipientName}</h2>
            <p>{product.name} · Buyer request from {requirement.buyerName}</p>
          </div>
          <button type="button" className="sbm-icon-button" onClick={onClose} aria-label="Close inquiry form">
            <X size={19} />
          </button>
        </div>
        <form className="sbm-inquiry-form" onSubmit={submit}>
          <div className="sbm-form-grid">
            <label>
              Quantity ({product.unit || requirement.unit})
              <input
                type="number"
                min="1"
                max={stock || undefined}
                step="1"
                required
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
              <small>Available stock: {stock.toLocaleString('en-IN')} {product.unit || 'kg'}</small>
            </label>
            <label>
              Offer price per {product.unit || requirement.unit}
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={offerPrice}
                onChange={(event) => setOfferPrice(event.target.value)}
              />
              <small>Buyer estimate: {formatCurrency(requirement.expectedPrice)} / {requirement.unit}</small>
            </label>
          </div>
          <label>
            Message
            <textarea required rows="4" maxLength="500" value={message} onChange={(event) => setMessage(event.target.value)} />
          </label>
          <div className="sbm-modal__actions">
            <button type="button" className="sbm-button sbm-button--quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="sbm-button sbm-button--primary">
              <Send size={16} aria-hidden="true" /> Send inquiry
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function FarmerRequirementCard({ requirement, products, minimumScore, searchQuery, onContact, forecastDemand }) {
  const query = searchQuery.trim().toLowerCase();
  const matches = getMatchingProducts(products, requirement, minimumScore)
    .filter(({ product }) => !query
      || `${product.name} ${product.farmerName} ${product.location} ${product.farmerVillage}`.toLowerCase().includes(query))
    .slice(0, 3);
  return (
    <article className="sbm-requirement-card">
      <div className="sbm-requirement-card__top">
        <div>
          <span className="sbm-eyebrow">SAMPLE BUYER REQUIREMENT</span>
          <h3>{requirement.crop} · {requirement.buyerName}</h3>
        </div>
        <span className="sbm-request-badge">Demo request</span>
      </div>
      <div className="sbm-requirement-facts">
        <span><Package size={15} />{requirement.quantity} {requirement.unit} requested</span>
        <span><MapPin size={15} />{requirement.location}</span>
        <span><ArrowUpRight size={15} />Up to {formatCurrency(requirement.expectedPrice)}/{requirement.unit}</span>
        {forecastDemand !== null && <span><BarChart3 size={15} />Best-model forecast: {forecastDemand.toLocaleString('en-IN')} {requirement.unit}/week</span>}
      </div>
      <p className="sbm-requirement-note">{requirement.notes}</p>
      {matches.length === 0 ? (
        <p className="sbm-no-match">No active listing meets the selected match-score filter.</p>
      ) : (
        <div className="sbm-farmer-matches">
          {matches.map(({ product, breakdown }) => (
            <div className="sbm-farmer-match" key={product.id}>
              <div>
                <strong>{product.name}</strong>
                <span>{formatCurrency(product.pricePerUnit ?? product.price ?? product.pricePerKg)}/{product.unit || 'kg'} · {breakdown.stockLabel}</span>
              </div>
              <MatchScore score={breakdown.score} />
              <button type="button" className="sbm-button sbm-button--small sbm-button--primary" onClick={() => onContact(product, requirement)}>
                <MessageSquareText size={15} aria-hidden="true" /> Send offer
              </button>
            </div>
          ))}
        </div>
      )}
      <details className="sbm-score-details">
        <summary>How the match score is calculated <ChevronDown size={15} aria-hidden="true" /></summary>
        {matches[0] && (
          <div className="sbm-score-breakdown">
            {Object.entries({
              'Crop type': matches[0].breakdown.crop,
              'Quantity / stock': matches[0].breakdown.quantity,
              Location: matches[0].breakdown.location,
              'Expected price': matches[0].breakdown.price,
              'Harvest availability': matches[0].breakdown.harvest,
            }).map(([label, factor]) => (
              <div key={label}><span>{label}: {factor.label}</span><b>{factor.score}/{factor.max}</b></div>
            ))}
          </div>
        )}
      </details>
    </article>
  );
}

function InquiryList({ inquiries, user, ownProductIds, onUpdateStatus }) {
  if (!inquiries.length) {
    return (
      <div className="sbm-empty sbm-empty--compact">
        <MessageSquareText size={22} aria-hidden="true" />
        <p>Your local demo inquiries will appear here.</p>
      </div>
    );
  }

  return (
    <div className="sbm-inquiry-list">
      {inquiries.map((inquiry) => {
        const isReceived = (ownProductIds.has(String(inquiry.productId)) && inquiry.senderId !== getInquiryIdentity(user))
          || (user?.role !== 'farmer' && inquiry.senderRole === 'farmer' && Boolean(inquiry.requirementId));
        const canManage = inquiry.senderId === getInquiryIdentity(user)
          || ownProductIds.has(String(inquiry.productId))
          || (user?.role !== 'farmer' && Boolean(inquiry.requirementId));
        return (
          <article className="sbm-inquiry-row" key={inquiry.id}>
            <div className="sbm-inquiry-row__copy">
              <strong>{inquiry.productName} · {inquiry.quantity} {inquiry.unit}</strong>
              <span>{isReceived ? `From ${inquiry.senderName}` : `To ${inquiry.senderRole === 'farmer' ? inquiry.buyerName : inquiry.farmerName}`} · {formatCurrency(inquiry.offerPrice)}/{inquiry.unit}</span>
              <small>{inquiry.message}</small>
            </div>
            <label className="sbm-status-control">
              <span>Status</span>
              <select
                aria-label={`Inquiry status for ${inquiry.productName}`}
                value={inquiry.status}
                disabled={!canManage}
                onChange={(event) => onUpdateStatus(inquiry.id, event.target.value)}
              >
                {INQUIRY_STATUSES.map((status) => (
                  <option value={status} key={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            </label>
          </article>
        );
      })}
    </div>
  );
}

export default function SmartBuyerMatching({ onAddProduct }) {
  const { user } = useAuth();
  const { products, loading } = useProducts();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isFarmer = user?.role === 'farmer';
  const visibleProducts = useMemo(
    () => products.filter(isMarketplaceProductVisible),
    [products]
  );
  const farmerProducts = useMemo(() => getFarmerProducts(visibleProducts, user), [visibleProducts, user]);
  const ownProductIds = useMemo(() => new Set(farmerProducts.map((product) => String(product.id))), [farmerProducts]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cropFilter, setCropFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [minimumScore, setMinimumScore] = useState(0);
  const [selectedRequirementId, setSelectedRequirementId] = useState('all');
  const [compareIds, setCompareIds] = useState([]);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [inquiries, setInquiries] = useState(readMatchingInquiries);
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [notice, setNotice] = useState(null);
  const forecastByCrop = useMemo(() => {
    let records = [];
    try {
      records = getAllDemandRecords();
    } catch (caughtError) {
      console.error('Smart Buyer Matching forecast records could not be loaded:', caughtError);
    }
    return Object.fromEntries(Object.entries(CROP_ID_BY_NAME).map(([crop, cropId]) => (
      [crop, getBestModelForecastForCrop(cropId, records, 7)]
    )));
  }, []);

  useEffect(() => {
    const refresh = () => setInquiries(readMatchingInquiries());
    window.addEventListener(MATCHING_INQUIRIES_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(MATCHING_INQUIRIES_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const regions = useMemo(
    () => [...new Set(SAMPLE_BUYER_REQUIREMENTS.map((requirement) => requirement.location.split(',').pop().trim()))].sort(),
    []
  );
  const crops = useMemo(
    () => [...new Set(SAMPLE_BUYER_REQUIREMENTS.map((requirement) => requirement.crop))].sort(),
    []
  );
  const requirements = useMemo(() => SAMPLE_BUYER_REQUIREMENTS.filter((requirement) => {
    const matchesFilters = (cropFilter === 'all' || requirement.crop === cropFilter)
      && (locationFilter === 'all' || requirement.location.endsWith(locationFilter));
    if (!matchesFilters || !searchQuery) return matchesFilters;
    const query = searchQuery.toLowerCase();
    const matchesRequest = `${requirement.crop} ${requirement.buyerName} ${requirement.location} ${requirement.notes}`.toLowerCase().includes(query);
    const matchesFarmerProduct = isFarmer && getMatchingProducts(farmerProducts, requirement, minimumScore)
      .some(({ product }) => `${product.name} ${product.farmerName} ${product.location} ${product.farmerVillage}`.toLowerCase().includes(query));
    return matchesRequest || matchesFarmerProduct;
  }).sort((left, right) => (
    (forecastByCrop[String(left.crop).toLowerCase()]?.weeklyDemand ?? 0)
    - (forecastByCrop[String(right.crop).toLowerCase()]?.weeklyDemand ?? 0)
  ) * -1), [cropFilter, locationFilter, searchQuery, isFarmer, farmerProducts, minimumScore, forecastByCrop]);
  const selectedRequirement = SAMPLE_BUYER_REQUIREMENTS.find((item) => item.id === selectedRequirementId);
  const matchingProducts = useMemo(() => {
    const eligibleRequirements = (selectedRequirement ? [selectedRequirement] : SAMPLE_BUYER_REQUIREMENTS).filter((requirement) => (
      (cropFilter === 'all' || requirement.crop === cropFilter)
      && (locationFilter === 'all' || requirement.location.endsWith(locationFilter))
    ));
    const matchesByProduct = new Map();
    for (const requirement of eligibleRequirements) {
      for (const match of getMatchingProducts(visibleProducts, requirement, minimumScore)) {
        const productKey = String(match.product.id);
        const current = matchesByProduct.get(productKey);
        if (!current || match.breakdown.score > current.breakdown.score) {
          matchesByProduct.set(productKey, { ...match, requirement });
        }
      }
    }
    return [...matchesByProduct.values()]
      .filter(({ product, requirement }) => !searchQuery
        || `${product.name} ${product.farmerName} ${product.location} ${product.farmerVillage} ${requirement.crop} ${requirement.buyerName}`.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((left, right) => right.breakdown.score - left.breakdown.score);
  }, [visibleProducts, selectedRequirement, cropFilter, locationFilter, minimumScore, searchQuery]);

  const visibleInquiries = useMemo(() => {
    const identity = getInquiryIdentity(user);
    const requirementIds = new Set(SAMPLE_BUYER_REQUIREMENTS.map((requirement) => requirement.id));
    return inquiries
      .filter((inquiry) => inquiry.senderId === identity
        || ownProductIds.has(String(inquiry.productId))
        || (!isFarmer && requirementIds.has(inquiry.requirementId)))
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  }, [inquiries, user, ownProductIds, isFarmer]);

  const updateInquiryStatus = (inquiryId, status) => {
    const nextInquiries = inquiries.map((inquiry) => (
      inquiry.id === inquiryId ? { ...inquiry, status, updatedAt: new Date().toISOString() } : inquiry
    ));
    if (!saveMatchingInquiries(nextInquiries)) {
      setNotice({ type: 'error', text: 'The inquiry status could not be saved in this browser. Check local storage access and try again.' });
      return;
    }
    setInquiries(nextInquiries);
    setNotice({ type: 'success', text: `Inquiry status updated to ${status}.` });
  };

  const submitInquiry = ({ quantity, offerPrice, message }) => {
    const parsedQuantity = Number(quantity);
    const parsedPrice = Number(offerPrice);
    const stock = Number(activeInquiry.product.quantity ?? activeInquiry.product.stock ?? 0);
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0 || parsedQuantity > stock
      || !Number.isFinite(parsedPrice) || parsedPrice <= 0 || !message.trim()) {
      setNotice({ type: 'error', text: 'Enter a valid quantity within listed stock, a price above zero, and a message.' });
      return;
    }
    const identity = getInquiryIdentity(user);
    const alreadySent = inquiries.some((inquiry) => (
      inquiry.senderId === identity
      && inquiry.productId === String(activeInquiry.product.id)
      && inquiry.requirementId === activeInquiry.requirement.id
    ));
    if (alreadySent) {
      setNotice({ type: 'error', text: 'You already sent an inquiry for this product and buyer request.' });
      setActiveInquiry(null);
      return;
    }

    const inquiry = createMatchingInquiry({ ...activeInquiry, user, quantity: parsedQuantity, offerPrice: parsedPrice, message });
    const nextInquiries = [inquiry, ...inquiries];
    if (!saveMatchingInquiries(nextInquiries)) {
      setNotice({ type: 'error', text: 'Your inquiry could not be saved in this browser. Check local storage access and try again.' });
      return;
    }
    setInquiries(nextInquiries);
    setActiveInquiry(null);
    setNotice({ type: 'success', text: 'Inquiry saved on this device. No message was sent to an external buyer or farmer.' });
  };

  const handleAddToCart = (product, quantity, options) => {
    addToCart(product, quantity, options);
    setNotice({ type: 'success', text: `${product.name} added to your demo cart.` });
  };

  const toggleCompare = (product) => {
    setCompareIds((current) => current.includes(String(product.id))
      ? current.filter((id) => id !== String(product.id))
      : [...current, String(product.id)].slice(-4));
  };

  const selectRequirement = (requirementId) => {
    setSelectedRequirementId(requirementId);
    setShowAllProducts(false);
  };

  const searchProducts = (query) => {
    setSearchQuery(query.trim());
    setShowAllProducts(false);
  };

  if (loading) return <div className="sbm-page"><div className="sbm-empty">Loading marketplace sample listings…</div></div>;

  return (
    <div className="sbm-page">
      <header className="sbm-hero">
        <div className="sbm-hero__copy">
          <span className="sbm-eyebrow"><Handshake size={15} aria-hidden="true" /> DEMO MARKETPLACE TOOL</span>
          <h1>Smart Buyer Matching</h1>
          <p>
            {isFarmer
              ? 'Compare sample buyer requests with your available listings and send a local demo offer.'
              : 'Explore sample farmer listings against buyer requirements and save a local demo inquiry.'}
          </p>
          <span className="sbm-demo-disclaimer"><ShieldAlert size={15} /> Sample data only · Not live buyer offers or market prices</span>
        </div>
        <div className="sbm-hero__stats">
          <div><strong>{isFarmer ? farmerProducts.length : visibleProducts.length}</strong><span>{isFarmer ? 'Your listed products' : 'Available listings'}</span></div>
          <div><strong>{SAMPLE_BUYER_REQUIREMENTS.length}</strong><span>Sample buyer requests</span></div>
          <div><strong>{visibleInquiries.length}</strong><span>Local inquiries</span></div>
        </div>
      </header>

      {notice && (
        <div className={`sbm-notice sbm-notice--${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message"><X size={16} /></button>
        </div>
      )}

      <section className="sbm-panel sbm-filters">
        <div className="sbm-filters__heading">
          <div><Search size={18} /><h2>Find a suitable match</h2></div>
          <p>Match score weighs crop, stock quantity, location, expected price, and harvest availability.</p>
        </div>
        <div className="sbm-filter-controls">
          <MarketplaceSearch
            products={isFarmer ? farmerProducts : visibleProducts}
            onSearch={searchProducts}
            className="sbm-search"
          />
          <label>
            Crop
            <select value={cropFilter} onChange={(event) => setCropFilter(event.target.value)}>
              <option value="all">All crops</option>
              {crops.map((crop) => <option value={crop} key={crop}>{crop}</option>)}
            </select>
          </label>
          <label>
            Buyer region
            <select value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
              <option value="all">All regions</option>
              {regions.map((region) => <option value={region} key={region}>{region}</option>)}
            </select>
          </label>
          <label>
            Minimum match
            <select value={minimumScore} onChange={(event) => setMinimumScore(Number(event.target.value))}>
              {MINIMUM_SCORE_OPTIONS.map((score) => <option value={score} key={score}>{score === 0 ? 'Any score' : `${score}% or higher`}</option>)}
            </select>
          </label>
        </div>
      </section>

      {isFarmer ? (
        <section className="sbm-section">
          <div className="sbm-section-heading">
            <div><span className="sbm-eyebrow">FOR FARMERS</span><h2>Buyer requests matched to your listings</h2></div>
            <span>{requirements.length} requests</span>
          </div>
          {farmerProducts.length === 0 ? (
            <div className="sbm-empty">
              <ShoppingBasket size={30} aria-hidden="true" />
              <h3>No products linked to this farmer account</h3>
              <p>Add a product listing to calculate matches against the sample buyer requests.</p>
              {onAddProduct && <button type="button" className="sbm-button sbm-button--primary" onClick={onAddProduct}>Add a product</button>}
            </div>
          ) : requirements.length === 0 ? (
            <div className="sbm-empty">No sample requests match your search and filters.</div>
          ) : (
            <div className="sbm-requirement-grid">
              {requirements.map((requirement) => (
                <FarmerRequirementCard
                  key={requirement.id}
                  requirement={requirement}
                  products={farmerProducts}
                  minimumScore={minimumScore}
                  searchQuery={searchQuery}
                  onContact={(product, selectedRequirement) => setActiveInquiry({ product, requirement: selectedRequirement })}
                  forecastDemand={forecastByCrop[String(requirement.crop).toLowerCase()]?.weeklyDemand ?? null}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="sbm-panel sbm-buyer-requests">
            <div className="sbm-section-heading">
              <div><span className="sbm-eyebrow">SAMPLE BUYER REQUIREMENTS</span><h2>Choose a request to find farmers</h2></div>
              <span>Demo requirements · not live purchase orders</span>
            </div>
            <div className="sbm-request-strip">
              <button
                type="button"
                className={`sbm-request-chip${selectedRequirementId === 'all' ? ' is-selected' : ''}`}
                onClick={() => selectRequirement('all')}
              >
                All requests <small>{SAMPLE_BUYER_REQUIREMENTS.length}</small>
              </button>
              {requirements.map((requirement) => (
                <button
                  type="button"
                  className={`sbm-request-chip${selectedRequirementId === requirement.id ? ' is-selected' : ''}`}
                  key={requirement.id}
                  onClick={() => selectRequirement(requirement.id)}
                >
                  <strong>{requirement.crop}</strong>
                  <small>{requirement.quantity} {requirement.unit} · {requirement.location}</small>
                  <span>{requirement.buyerName} · up to {formatCurrency(requirement.expectedPrice)}/{requirement.unit}</span>
                  <small>Best-model demand: {forecastByCrop[String(requirement.crop).toLowerCase()]?.weeklyDemand?.toLocaleString('en-IN') ?? '—'} {requirement.unit}/week</small>
                </button>
              ))}
            </div>
          </section>

          <section className="sbm-section">
            <div className="sbm-section-heading">
              <div><span className="sbm-eyebrow">FOR BUYERS</span><h2>Suitable farmer listings</h2></div>
              <span>{matchingProducts.length} matched listings</span>
            </div>
            {matchingProducts.length === 0 ? (
              <div className="sbm-empty">
                <Package size={28} aria-hidden="true" />
                <h3>No listings meet these filters</h3>
                <p>Try a different crop, region, minimum score, or search term.</p>
              </div>
            ) : (
              <>
                <div className="sbm-product-grid">
                  {matchingProducts.slice(0, showAllProducts ? matchingProducts.length : 12).map(({ product, breakdown, requirement }) => (
                    <div className="sbm-product-match" key={`${product.id}-${requirement.id}`}>
                      <ProductCard
                        product={product}
                        inWishlist={isInWishlist}
                        onToggleWishlist={toggleWishlist}
                        onAddToCart={handleAddToCart}
                        isComparing={compareIds.includes(String(product.id))}
                        onToggleCompare={toggleCompare}
                      />
                      <div className="sbm-product-match__footer">
                        <div>
                          <MatchScore score={breakdown.score} />
                          <span>Best fit: {requirement.crop} · {requirement.buyerName}</span>
                        </div>
                        <button
                          type="button"
                          className="sbm-button sbm-button--primary"
                          onClick={() => setActiveInquiry({ product, requirement })}
                        >
                          <MessageSquareText size={15} aria-hidden="true" /> Contact farmer
                        </button>
                      </div>
                      <details className="sbm-score-details sbm-score-details--card">
                        <summary>Score breakdown <ChevronDown size={15} aria-hidden="true" /></summary>
                        <div className="sbm-score-breakdown">
                          {Object.entries({
                            'Crop type': breakdown.crop,
                            'Quantity / stock': breakdown.quantity,
                            Location: breakdown.location,
                            'Expected price': breakdown.price,
                            'Harvest availability': breakdown.harvest,
                          }).map(([label, factor]) => (
                            <div key={label}><span>{label}: {factor.label}</span><b>{factor.score}/{factor.max}</b></div>
                          ))}
                        </div>
                      </details>
                    </div>
                  ))}
                </div>
                {matchingProducts.length > 12 && (
                  <button type="button" className="sbm-button sbm-button--quiet sbm-show-more" onClick={() => setShowAllProducts((current) => !current)}>
                    {showAllProducts ? 'Show fewer listings' : `Show all ${matchingProducts.length} matching listings`}
                  </button>
                )}
              </>
            )}
          </section>
        </>
      )}

      <section className="sbm-panel sbm-inquiries">
        <div className="sbm-section-heading">
          <div><span className="sbm-eyebrow">SAVED IN THIS BROWSER</span><h2>Your inquiries and status</h2></div>
          <span>LocalStorage demo · no external messages</span>
        </div>
        <InquiryList
          inquiries={visibleInquiries}
          user={user}
          ownProductIds={ownProductIds}
          onUpdateStatus={updateInquiryStatus}
        />
      </section>

      {compareIds.length > 0 && (
        <aside className="sbm-compare-summary" role="status">
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>Comparing {compareIds.length} listing{compareIds.length === 1 ? '' : 's'}: {visibleProducts.filter((product) => compareIds.includes(String(product.id))).map((product) => product.name).join(', ')}</span>
        </aside>
      )}

      {activeInquiry && (
        <InquiryComposer
          product={activeInquiry.product}
          requirement={activeInquiry.requirement}
          recipientName={isFarmer ? activeInquiry.requirement.buyerName : activeInquiry.product.farmerName || 'farmer'}
          isFarmer={isFarmer}
          onClose={() => setActiveInquiry(null)}
          onSubmit={submitInquiry}
        />
      )}
    </div>
  );
}
