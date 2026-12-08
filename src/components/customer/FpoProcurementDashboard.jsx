import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  MapPin,
  Package,
  Plus,
  Users,
} from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import {
  SAMPLE_BULK_REQUIREMENTS,
  SAMPLE_FPO_FARMERS,
  SAMPLE_FPO_PROFILE,
} from '../../data/fpoProcurement';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import {
  buildAssociatedListings,
  buildCombinedInventory,
  createProcurementRequest,
  FPO_REQUESTS_UPDATED_EVENT,
  getAllowedProcurementStatusTransitions,
  getQuantityTotals,
  readProcurementRequests,
  saveProcurementRequests,
  transitionProcurementRequest,
  validateProcurementContributions,
} from '../../services/fpoProcurement';
import './FpoProcurementDashboard.css';

const INITIAL_REQUIREMENT_ID = SAMPLE_BULK_REQUIREMENTS[0].id;

function formatQuantity(value) {
  return Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date not set'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function statusLabel(status) {
  return String(status || '').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function QuantitySummary({ totals }) {
  if (!totals.length) return <span>0 listed quantity</span>;
  return (
    <span>
      {totals.map(({ unit, quantity }) => `${formatQuantity(quantity)} ${unit}`).join(' · ')}
    </span>
  );
}

function FpoProfile({ farmerCount, listingCount }) {
  return (
    <section className="fpo-profile">
      <div className="fpo-profile__identity">
        <span className="fpo-profile__icon"><Building2 size={23} aria-hidden="true" /></span>
        <div>
          <span className="fpo-eyebrow">SAMPLE ORGANIZATION PROFILE</span>
          <h2>{SAMPLE_FPO_PROFILE.name}</h2>
          <p>{SAMPLE_FPO_PROFILE.description}</p>
        </div>
        <span className="fpo-demo-tag">Demo FPO</span>
      </div>
      <div className="fpo-profile__facts">
        <span><ClipboardList size={15} />{SAMPLE_FPO_PROFILE.registrationNumber}</span>
        <span><MapPin size={15} />{SAMPLE_FPO_PROFILE.location}</span>
        <span><Users size={15} />{farmerCount} associated sample farmers</span>
        <span><Package size={15} />{listingCount} associated listings</span>
        <span>{SAMPLE_FPO_PROFILE.contactEmail}</span>
      </div>
    </section>
  );
}

function InventoryTable({ inventory, farmers, search, onSearch, showAll, onToggleAll }) {
  const farmerNames = new Map(farmers.map((farmer) => [farmer.id, farmer.name]));
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = inventory.filter((row) => (
    !normalizedSearch || `${row.crop} ${row.unit} ${row.farmers.map((farmer) => farmerNames.get(farmer.farmerId)).join(' ')}`
      .toLowerCase()
      .includes(normalizedSearch)
  ));
  const displayed = showAll ? filtered : filtered.slice(0, 10);

  return (
    <section className="fpo-panel">
      <div className="fpo-panel__header">
        <div>
          <span className="fpo-eyebrow">COMBINED STOCK</span>
          <h2>Combined crop inventory</h2>
          <p>Available quantities are reduced by active procurement reservations.</p>
        </div>
        <label className="fpo-search">
          <span className="fpo-sr-only">Search combined inventory</span>
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search crops or farmers" />
        </label>
      </div>
      {displayed.length === 0 ? (
        <div className="fpo-empty">No inventory matches that search.</div>
      ) : (
        <div className="fpo-table-scroll">
          <table className="fpo-table">
            <thead>
              <tr><th>Crop</th><th>Available quantity</th><th>Listings</th><th>Contributing farmers</th><th>Contribution breakdown</th></tr>
            </thead>
            <tbody>
              {displayed.map((row) => (
                <tr key={`${row.cropKey}-${row.unit}`}>
                  <td><strong>{row.crop}</strong><small>per {row.unit}</small></td>
                  <td><strong>{formatQuantity(row.availableQuantity)} {row.unit}</strong></td>
                  <td>{row.listingCount}</td>
                  <td>{row.farmerCount}</td>
                  <td>
                    <details className="fpo-breakdown">
                      <summary>View farmers <ChevronDown size={14} /></summary>
                      <ul>
                        {row.farmers.map((farmer) => (
                          <li key={farmer.farmerId}>
                            <span>{farmerNames.get(farmer.farmerId) || 'Sample farmer'}</span>
                            <b>{formatQuantity(farmer.quantity)} {row.unit}</b>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {filtered.length > 10 && (
        <button type="button" className="fpo-text-button" onClick={onToggleAll}>
          {showAll ? 'Show fewer crops' : `Show all ${filtered.length} crops`}
        </button>
      )}
    </section>
  );
}

function AssociatedListings({ listings, search, onSearch, selectedCrop, onCropChange, showAll, onToggleAll }) {
  const crops = [...new Set(listings.map((listing) => listing.cropKey))].sort();
  const query = search.trim().toLowerCase();
  const filtered = listings.filter((listing) => (
    (selectedCrop === 'all' || listing.cropKey === selectedCrop)
    && (!query || `${listing.name} ${listing.variety} ${listing.fpoFarmer.name} ${listing.fpoFarmer.location}`.toLowerCase().includes(query))
  ));
  const displayed = showAll ? filtered : filtered.slice(0, 12);

  return (
    <section className="fpo-panel">
      <div className="fpo-panel__header">
        <div>
          <span className="fpo-eyebrow">FPO MEMBER SUPPLY</span>
          <h2>Associated farmer listings</h2>
          <p>Listings come from the existing local marketplace sample inventory.</p>
        </div>
        <div className="fpo-listing-filters">
          <label>
            <span className="fpo-sr-only">Search associated listings</span>
            <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search listings" />
          </label>
          <label>
            <span className="fpo-sr-only">Filter listings by crop</span>
            <select value={selectedCrop} onChange={(event) => onCropChange(event.target.value)}>
              <option value="all">All crops</option>
              {crops.map((crop) => <option value={crop} key={crop}>{crop.replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}
            </select>
          </label>
        </div>
      </div>
      {displayed.length === 0 ? (
        <div className="fpo-empty">No associated listings match these filters.</div>
      ) : (
        <div className="fpo-table-scroll">
          <table className="fpo-table">
            <thead>
              <tr><th>Crop and variety</th><th>Farmer</th><th>Farm location</th><th>Unit price</th><th>Listed stock</th><th>Reserved</th><th>Available</th></tr>
            </thead>
            <tbody>
              {displayed.map((listing) => (
                <tr key={listing.id}>
                  <td><strong>{listing.name}</strong><small>{listing.variety || listing.category || listing.unit}</small></td>
                  <td>{listing.fpoFarmer.name}</td>
                  <td>{listing.fpoFarmer.location}</td>
                  <td>{formatCurrency(listing.pricePerUnit ?? listing.price)}/{listing.unit}</td>
                  <td>{formatQuantity(listing.listedQuantity)} {listing.unit}</td>
                  <td>{formatQuantity(listing.reservedQuantity)} {listing.unit}</td>
                  <td><strong>{formatQuantity(listing.availableQuantity)} {listing.unit}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {filtered.length > 12 && (
        <button type="button" className="fpo-text-button" onClick={onToggleAll}>
          {showAll ? 'Show fewer listings' : `Show all ${filtered.length} listings`}
        </button>
      )}
    </section>
  );
}

function BuyerRequirements({ requirements, selectedId, onSelect }) {
  return (
    <section className="fpo-panel">
      <div className="fpo-panel__header">
        <div>
          <span className="fpo-eyebrow">SAMPLE BULK BUYER DEMAND</span>
          <h2>Buyer requirements</h2>
          <p>Illustrative buyer requests only; not live purchase orders or price quotes.</p>
        </div>
      </div>
      <div className="fpo-requirement-grid">
        {requirements.map((requirement) => (
          <button
            type="button"
            className={`fpo-requirement-card${selectedId === requirement.id ? ' is-selected' : ''}`}
            onClick={() => onSelect(requirement.id)}
            key={requirement.id}
          >
            <span className="fpo-requirement-card__title"><strong>{requirement.crop}</strong><small>{requirement.buyerName}</small></span>
            <span>{formatQuantity(requirement.quantity)} {requirement.unit} requested</span>
            <span>Target: {formatCurrency(requirement.targetPrice)}/{requirement.unit}</span>
            <span><MapPin size={14} />{requirement.deliveryLocation}</span>
            <span><CalendarDays size={14} />By {formatDate(requirement.deliveryBy)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function ProcurementComposer({
  requirement,
  requirements,
  listings,
  inventory,
  quantities,
  errors,
  onRequirementChange,
  onQuantityChange,
  onCreate,
}) {
  const cropListings = listings.filter((listing) => (
    listing.cropKey === requirement.cropKey
    && String(listing.unit || '').toLowerCase() === String(requirement.unit || '').toLowerCase()
    && listing.availableQuantity > 0
  ));
  const totalAvailable = cropListings.reduce((sum, listing) => sum + listing.availableQuantity, 0);
  const currentInventory = inventory.find((row) => row.cropKey === requirement.cropKey && row.unit === requirement.unit);

  return (
    <section className="fpo-panel fpo-composer">
      <div className="fpo-panel__header">
        <div>
          <span className="fpo-eyebrow">CREATE A POOLED REQUEST</span>
          <h2>Build a procurement request</h2>
          <p>Choose farmer listing quantities to combine supply for one buyer requirement.</p>
        </div>
      </div>
      <label className="fpo-requirement-select">
        Buyer requirement
        <select value={requirement.id} onChange={(event) => onRequirementChange(event.target.value)}>
          {requirements.map((item) => (
            <option value={item.id} key={item.id}>
              {item.crop} · {item.buyerName} · {formatQuantity(item.quantity)} {item.unit}
            </option>
          ))}
        </select>
      </label>
      <div className="fpo-request-summary">
        <div><span>Buyer target</span><strong>{formatQuantity(requirement.quantity)} {requirement.unit}</strong></div>
        <div><span>FPO available</span><strong>{formatQuantity(currentInventory?.availableQuantity || 0)} {requirement.unit}</strong></div>
        <div><span>Buyer target price</span><strong>{formatCurrency(requirement.targetPrice)}/{requirement.unit}</strong></div>
        <div><span>Delivery by</span><strong>{formatDate(requirement.deliveryBy)}</strong></div>
      </div>

      {cropListings.length === 0 ? (
        <div className="fpo-empty fpo-empty--inline">
          <AlertCircle size={19} />
          No unreserved {requirement.crop} listings in this sample FPO match the requested unit.
        </div>
      ) : (
        <>
          <div className="fpo-table-scroll">
            <table className="fpo-table fpo-contribution-table">
              <thead>
                <tr><th>Contributing farmer</th><th>Listing</th><th>Available now</th><th>List price</th><th>Contribute</th></tr>
              </thead>
              <tbody>
                {cropListings.map((listing) => (
                  <tr key={listing.id}>
                    <td><strong>{listing.fpoFarmer.name}</strong><small>{listing.fpoFarmer.location}</small></td>
                    <td>{listing.name}<small>{listing.variety || listing.category}</small></td>
                    <td>{formatQuantity(listing.availableQuantity)} {listing.unit}</td>
                    <td>{formatCurrency(listing.pricePerUnit ?? listing.price)}/{listing.unit}</td>
                    <td>
                      <label className="fpo-contribution-input">
                        <span className="fpo-sr-only">Contribution from {listing.fpoFarmer.name} for {listing.name}</span>
                        <input
                          type="number"
                          min="0"
                          max={listing.availableQuantity}
                          step="0.1"
                          value={quantities[String(listing.id)] ?? ''}
                          onChange={(event) => onQuantityChange(String(listing.id), event.target.value)}
                          placeholder="0"
                        />
                        <span>{listing.unit}</span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fpo-help-text">
            Select at least two different farmers. Each farmer can contribute one listing once; quantities cannot exceed available stock or the buyer’s total requirement.
            {totalAvailable > 0 && ` ${formatQuantity(totalAvailable)} ${requirement.unit} available across ${cropListings.length} listings.`}
          </p>
        </>
      )}

      {errors.length > 0 && (
        <ul className="fpo-errors" role="alert">
          {errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      )}
      <button type="button" className="fpo-button fpo-button--primary" onClick={onCreate} disabled={cropListings.length === 0}>
        <Plus size={16} aria-hidden="true" /> Create combined request
      </button>
    </section>
  );
}

function ProcurementRequests({ requests, onUpdateStatus }) {
  return (
    <section className="fpo-panel">
      <div className="fpo-panel__header">
        <div>
          <span className="fpo-eyebrow">LOCAL DEMO REQUESTS</span>
          <h2>Procurement requests & bulk order summary</h2>
          <p>Contributions reserve sample listing stock until a request is cancelled.</p>
        </div>
        <strong className="fpo-request-count">{requests.length} requests</strong>
      </div>
      {requests.length === 0 ? (
        <div className="fpo-empty">
          <ClipboardList size={26} />
          <strong>No procurement requests yet</strong>
          <span>Choose a buyer requirement and combine farmer contributions to create one.</span>
        </div>
      ) : (
        <div className="fpo-order-list">
          {requests.map((request) => {
            const allowedStatuses = getAllowedProcurementStatusTransitions(request.status);
            return (
              <article className="fpo-order-card" key={request.id}>
                <div className="fpo-order-card__header">
                  <div>
                    <span className="fpo-eyebrow">{request.id}</span>
                    <h3>{request.requirement.crop} for {request.requirement.buyerName}</h3>
                    <p>Created {formatDate(request.createdAt)} · Deliver to {request.requirement.deliveryLocation}</p>
                  </div>
                  <label className="fpo-status-control">
                    <span>Request status</span>
                    <select
                      value={request.status}
                      aria-label={`Status for ${request.requirement.crop} bulk request`}
                      onChange={(event) => onUpdateStatus(request.id, event.target.value)}
                    >
                      {[request.status, ...allowedStatuses].map((status) => (
                        <option value={status} key={status}>{statusLabel(status)}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="fpo-order-summary">
                  <div><span>Buyer requirement</span><strong>{formatQuantity(request.requirement.quantity)} {request.unit}</strong></div>
                  <div><span>Combined from farmers</span><strong>{formatQuantity(request.totalQuantity)} {request.unit}</strong></div>
                  <div><span>Remaining to source</span><strong>{formatQuantity(request.remainingQuantity)} {request.unit}</strong></div>
                  <div><span>Estimated listing value</span><strong>{formatCurrency(request.estimatedValue)}</strong></div>
                </div>
                <details className="fpo-order-contributions">
                  <summary>Farmer contribution breakdown ({request.contributions.length}) <ChevronDown size={15} /></summary>
                  <div className="fpo-table-scroll">
                    <table className="fpo-table">
                      <thead><tr><th>Farmer</th><th>Listing</th><th>Quantity</th><th>List price</th><th>Estimated value</th></tr></thead>
                      <tbody>
                        {request.contributions.map((contribution) => (
                          <tr key={`${request.id}-${contribution.productId}`}>
                            <td><strong>{contribution.farmerName}</strong><small>{contribution.farmerLocation}</small></td>
                            <td>{contribution.productName}</td>
                            <td>{formatQuantity(contribution.quantity)} {contribution.unit}</td>
                            <td>{formatCurrency(contribution.unitPrice)}/{contribution.unit}</td>
                            <td>{formatCurrency(contribution.lineValue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function FpoProcurementDashboard() {
  const { products, loading } = useProducts();
  const [requests, setRequests] = useState(readProcurementRequests);
  const [selectedRequirementId, setSelectedRequirementId] = useState(INITIAL_REQUIREMENT_ID);
  const [quantities, setQuantities] = useState({});
  const [validationErrors, setValidationErrors] = useState([]);
  const [notice, setNotice] = useState(null);
  const [inventorySearch, setInventorySearch] = useState('');
  const [listingSearch, setListingSearch] = useState('');
  const [listingCrop, setListingCrop] = useState('all');
  const [showAllInventory, setShowAllInventory] = useState(false);
  const [showAllListings, setShowAllListings] = useState(false);
  const requirement = SAMPLE_BULK_REQUIREMENTS.find((item) => item.id === selectedRequirementId)
    || SAMPLE_BULK_REQUIREMENTS[0];
  const memberNames = useMemo(() => new Set(SAMPLE_FPO_FARMERS.map((farmer) => farmer.name.toLowerCase())), []);
  const memberListings = useMemo(() => {
    const marketplaceProducts = products.filter(isMarketplaceProductVisible)
      .filter((product) => memberNames.has(String(product.farmerName || '').toLowerCase()));
    return buildAssociatedListings(marketplaceProducts, SAMPLE_FPO_FARMERS, requests);
  }, [products, memberNames, requests]);
  const combinedInventory = useMemo(() => buildCombinedInventory(memberListings), [memberListings]);
  const totalByUnit = useMemo(() => getQuantityTotals(memberListings), [memberListings]);
  const activeRequestCount = requests.filter((request) => request.status !== 'cancelled').length;

  useEffect(() => {
    const refresh = () => setRequests(readProcurementRequests());
    window.addEventListener(FPO_REQUESTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(FPO_REQUESTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const handleCreateRequest = () => {
    const contributions = Object.entries(quantities)
      .filter(([, quantity]) => Number(quantity) > 0)
      .map(([productId, quantity]) => ({ productId, quantity: Number(quantity) }));
    const validation = validateProcurementContributions(requirement, contributions, memberListings);
    setValidationErrors(validation.errors);
    setNotice(null);
    if (!validation.valid) return;

    let request;
    try {
      request = createProcurementRequest(requirement, validation);
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
      return;
    }

    const nextRequests = [request, ...requests];
    if (!saveProcurementRequests(nextRequests)) {
      setNotice({ type: 'error', text: 'The request could not be saved in this browser. Check local storage access and try again.' });
      return;
    }
    setRequests(nextRequests);
    setQuantities({});
    setValidationErrors([]);
    setNotice({ type: 'success', text: 'Combined request saved locally. Contributed stock is reserved in this FPO demo inventory.' });
  };

  const handleStatusChange = (requestId, status) => {
    let nextRequests;
    try {
      nextRequests = transitionProcurementRequest(requests, requestId, status);
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
      return;
    }
    if (!saveProcurementRequests(nextRequests)) {
      setNotice({ type: 'error', text: 'The status could not be saved in this browser. Check local storage access and try again.' });
      return;
    }
    setRequests(nextRequests);
    setNotice({ type: 'success', text: `Procurement request status updated to ${statusLabel(status)}.` });
  };

  if (loading) {
    return <div className="fpo-dashboard"><div className="fpo-empty">Loading sample FPO inventory…</div></div>;
  }

  return (
    <div className="fpo-dashboard">
      <header className="fpo-page-heading">
        <div>
          <span className="fpo-eyebrow"><Building2 size={15} aria-hidden="true" /> FPO WORKSPACE · FRONTEND DEMO</span>
          <h1>FPO & Bulk Procurement</h1>
          <p>Pool sample farmer supply to prepare transparent bulk procurement requests.</p>
        </div>
        <span className="fpo-demo-tag">Static sample data · LocalStorage only</span>
      </header>

      {notice && (
        <div className={`fpo-notice fpo-notice--${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notification">×</button>
        </div>
      )}

      <FpoProfile farmerCount={SAMPLE_FPO_FARMERS.length} listingCount={memberListings.length} />

      <section className="fpo-stat-grid" aria-label="FPO inventory summary">
        <article className="fpo-stat-card"><span>Associated farmers</span><strong>{SAMPLE_FPO_FARMERS.length}</strong><small>Sample FPO members</small></article>
        <article className="fpo-stat-card"><span>Farmer listings</span><strong>{memberListings.length.toLocaleString('en-IN')}</strong><small>Existing marketplace listings</small></article>
        <article className="fpo-stat-card"><span>Total available quantity</span><strong><QuantitySummary totals={totalByUnit} /></strong><small>Shown by unit; unlike units are not added together</small></article>
        <article className="fpo-stat-card"><span>Active requests</span><strong>{activeRequestCount}</strong><small>Requests not cancelled</small></article>
      </section>

      <BuyerRequirements
        requirements={SAMPLE_BULK_REQUIREMENTS}
        selectedId={selectedRequirementId}
        onSelect={(id) => {
          setSelectedRequirementId(id);
          setQuantities({});
          setValidationErrors([]);
        }}
      />

      <ProcurementComposer
        requirement={requirement}
        requirements={SAMPLE_BULK_REQUIREMENTS}
        listings={memberListings}
        inventory={combinedInventory}
        quantities={quantities}
        errors={validationErrors}
        onRequirementChange={(id) => {
          setSelectedRequirementId(id);
          setQuantities({});
          setValidationErrors([]);
        }}
        onQuantityChange={(productId, quantity) => {
          setQuantities((current) => ({ ...current, [productId]: quantity }));
          setValidationErrors([]);
        }}
        onCreate={handleCreateRequest}
      />

      <ProcurementRequests requests={requests} onUpdateStatus={handleStatusChange} />

      <InventoryTable
        inventory={combinedInventory}
        farmers={SAMPLE_FPO_FARMERS}
        search={inventorySearch}
        onSearch={setInventorySearch}
        showAll={showAllInventory}
        onToggleAll={() => setShowAllInventory((current) => !current)}
      />

      <AssociatedListings
        listings={memberListings}
        search={listingSearch}
        onSearch={setListingSearch}
        selectedCrop={listingCrop}
        onCropChange={setListingCrop}
        showAll={showAllListings}
        onToggleAll={() => setShowAllListings((current) => !current)}
      />
      <p className="fpo-data-note"><CheckCircle2 size={15} /> Buyer requests, FPO identity, and farmer association are illustrative demo data. No backend or external ordering service is used.</p>
    </div>
  );
}
