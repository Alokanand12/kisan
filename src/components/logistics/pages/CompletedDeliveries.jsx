import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogistics } from '../../../context/LogisticsContext';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Eye,
  CheckCircle2,
  FileText,
  Download,
  MapPin,
  Package,
  User,
  Clock,
  Camera,
  Signature,
  Shield,
} from 'lucide-react';
import './CompletedDeliveries.css';

const STATUS_LABELS = {
  delivered: 'Delivered',
};

const STATUS_COLORS = {
  delivered: '#10B981',
};

const ITEMS_PER_PAGE = 15;

const PROOF_TYPES = {
  signature: 'Customer Signature',
  otp: 'OTP Verification',
  photo: 'Delivery Photo',
  note: 'Delivery Note',
};

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || '#6B7280';
  const label = STATUS_LABELS[status] || status;
  return (
    <span
      className="completed-deliveries__status-badge"
      style={{ background: `${color}15`, color }}
    >
      <CheckCircle2 size={12} />
      {label}
    </span>
  );
}

function ProofIcons({ proof }) {
  const icons = [];
  if (proof.signature) icons.push(<Signature key="sig" size={14} title="Signature" />);
  if (proof.otpVerified) icons.push(<Shield key="otp" size={14} title="OTP Verified" />);
  if (proof.photos?.length) icons.push(<Camera key="photo" size={14} title={`${proof.photos.length} Photo(s)`} />);
  if (proof.notes) icons.push(<FileText key="note" size={14} title="Delivery Note" />);
  return <div className="completed-deliveries__proof-icons">{icons}</div>;
}

function ShipmentRow({ shipment, onView, onDownloadProof, isSelected, onSelect }) {
  const proof = shipment.proofOfDelivery || {};

  return (
    <tr className={`completed-deliveries__row ${isSelected ? 'completed-deliveries__row--selected' : ''}`}>
      <td className="completed-deliveries__cell completed-deliveries__cell--checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => { e.stopPropagation(); onSelect(shipment.id); }}
          aria-label={`Select shipment ${shipment.trackingNumber}`}
        />
      </td>
      <td className="completed-deliveries__cell">
        <div className="completed-deliveries__tracking">
          <span className="completed-deliveries__tracking-number">{shipment.trackingNumber}</span>
          <span className="completed-deliveries__tracking-carrier">{shipment.carrier}</span>
        </div>
      </td>
      <td className="completed-deliveries__cell">
        <div className="completed-deliveries__order">
          <span className="completed-deliveries__order-id">{shipment.orderId}</span>
          {shipment.farmerIds.length > 1 && (
            <span className="completed-deliveries__multi-farmer" title={`${shipment.farmerIds.length} farmers`}>
              <Package size={12} />
              {shipment.farmerIds.length} farmers
            </span>
          )}
        </div>
      </td>
      <td className="completed-deliveries__cell">
        <StatusBadge status={shipment.status} />
      </td>
      <td className="completed-deliveries__cell">
        <div className="completed-deliveries__partner">
          {shipment.partnerName ? (
            <>
              <span className="completed-deliveries__partner-name">{shipment.partnerName}</span>
              {shipment.partnerVehicle && (
                <span className="completed-deliveries__partner-vehicle">{shipment.partnerVehicle}</span>
              )}
            </>
          ) : (
            <span className="completed-deliveries__partner-unassigned">—</span>
          )}
        </div>
      </td>
      <td className="completed-deliveries__cell">
        <div className="completed-deliveries__address">
          <div className="completed-deliveries__address-item">
            <MapPin size={14} className="completed-deliveries__address-icon" />
            <span className="completed-deliveries__address-label">To:</span>
            <span className="completed-deliveries__address-value">
              {shipment.deliveryAddress?.city}, {shipment.deliveryAddress?.state}
            </span>
          </div>
        </div>
      </td>
      <td className="completed-deliveries__cell">
        <div className="completed-deliveries__dates">
          {shipment.actualDeliveryDate && (
            <span className="completed-deliveries__date-delivered">
              Delivered: {new Date(shipment.actualDeliveryDate).toLocaleDateString()}
            </span>
          )}
          <span className="completed-deliveries__date-created">
            Created: {new Date(shipment.createdAt).toLocaleDateString()}
          </span>
        </div>
      </td>
      <td className="completed-deliveries__cell">
        <ProofIcons proof={proof} />
      </td>
      <td className="completed-deliveries__cell">
        <div className="completed-deliveries__amount">₹{shipment.deliveryCharge?.toLocaleString() || '0'}</div>
      </td>
      <td className="completed-deliveries__cell completed-deliveries__cell--actions">
        <div className="completed-deliveries__action-buttons">
          <button
            className="completed-deliveries__btn completed-deliveries__btn--secondary"
            onClick={(e) => { e.stopPropagation(); onView(shipment); }}
            title="View Details"
          >
            <Eye size={16} />
          </button>
          {(proof.signature || proof.otpVerified || proof.photos?.length) && (
            <button
              className="completed-deliveries__btn completed-deliveries__btn--primary"
              onClick={(e) => { e.stopPropagation(); onDownloadProof(shipment); }}
              title="Download Proof"
            >
              <Download size={16} />
              <span>Proof</span>
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function ProofModal({ shipment, onClose }) {
  if (!shipment) return null;
  const proof = shipment.proofOfDelivery || {};

  return (
    <div className="completed-deliveries__modal-overlay" onClick={onClose}>
      <div className="completed-deliveries__modal" onClick={(e) => e.stopPropagation()}>
        <div className="completed-deliveries__modal-header">
          <h3>Proof of Delivery - {shipment.trackingNumber}</h3>
          <button className="completed-deliveries__modal-close" onClick={onClose}>
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
        <div className="completed-deliveries__modal-body">
          <div className="completed-deliveries__proof-section">
            <h4>Delivery Details</h4>
            <div className="completed-deliveries__proof-grid">
              <div>
                <label>Delivered To</label>
                <p>{shipment.deliveryAddress?.name || 'Customer'}</p>
              </div>
              <div>
                <label>Delivery Address</label>
                <p>
                  {shipment.deliveryAddress?.address}, {shipment.deliveryAddress?.city},
                  {shipment.deliveryAddress?.state} - {shipment.deliveryAddress?.pincode}
                </p>
              </div>
              <div>
                <label>Delivered By</label>
                <p>{shipment.partnerName || 'Not assigned'}</p>
              </div>
              <div>
                <label>Vehicle</label>
                <p>{shipment.partnerVehicle || '—'}</p>
              </div>
              <div>
                <label>Date & Time</label>
                <p>{shipment.actualDeliveryDate ? new Date(shipment.actualDeliveryDate).toLocaleString() : '—'}</p>
              </div>
              <div>
                <label>OTP Verified</label>
                <p>{proof.otpVerified ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </div>

          {proof.signature && (
            <div className="completed-deliveries__proof-section">
              <h4>Customer Signature</h4>
              <div className="completed-deliveries__signature">
                <img src={proof.signature} alt="Customer signature" />
              </div>
            </div>
          )}

          {proof.photos?.length && (
            <div className="completed-deliveries__proof-section">
              <h4>Delivery Photos ({proof.photos.length})</h4>
              <div className="completed-deliveries__photo-grid">
                {proof.photos.map((photo, idx) => (
                  <img key={idx} src={photo} alt={`Delivery photo ${idx + 1}`} />
                ))}
              </div>
            </div>
          )}

          {proof.notes && (
            <div className="completed-deliveries__proof-section">
              <h4>Delivery Notes</h4>
              <p className="completed-deliveries__notes">{proof.notes}</p>
            </div>
          )}
        </div>
        <div className="completed-deliveries__modal-footer">
          <button className="completed-deliveries__btn completed-deliveries__btn--secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function CompletedDeliveries() {
  const { shipments } = useLogistics();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'actualDeliveryDate', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [proofModalShipment, setProofModalShipment] = useState(null);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const completedShipments = useMemo(() => {
    let result = shipments.filter(s => s.status === 'delivered');

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.trackingNumber.toLowerCase().includes(query) ||
        s.orderId.toLowerCase().includes(query) ||
        s.carrier?.toLowerCase().includes(query) ||
        s.partnerName?.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (['createdAt', 'actualDeliveryDate', 'updatedAt'].includes(sortConfig.key)) {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [shipments, searchQuery, sortConfig]);

  const totalPages = Math.ceil(completedShipments.length / ITEMS_PER_PAGE);
  const paginatedShipments = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return completedShipments.slice(start, start + ITEMS_PER_PAGE);
  }, [completedShipments, currentPage]);

  const handleView = useCallback((shipment) => {
    navigate(`/admin/logistics/shipments/${shipment.id}`);
  }, [navigate]);

  const handleDownloadProof = useCallback((shipment) => {
    setProofModalShipment(shipment);
  }, []);

  const handleSelect = useCallback((id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === paginatedShipments.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedShipments.map(s => s.id)));
    }
  }, [selectedIds.size, paginatedShipments]);

  const withProofCount = completedShipments.filter(s => {
    const p = s.proofOfDelivery || {};
    return p.signature || p.otpVerified || p.photos?.length || p.notes;
  }).length;

  return (
    <div className="completed-deliveries" role="main">
      <div className="completed-deliveries__header">
        <div className="completed-deliveries__header-left">
          <h1 className="completed-deliveries__title">Completed Deliveries</h1>
          <p className="completed-deliveries__subtitle">
            Successfully delivered shipments with proof of delivery
            {withProofCount > 0 && (
              <span className="completed-deliveries__proof-badge">
                {withProofCount} with proof
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="completed-deliveries__stats">
        <div className="completed-deliveries__stat">
          <span className="completed-deliveries__stat-value">{completedShipments.length}</span>
          <span className="completed-deliveries__stat-label">Total Delivered</span>
        </div>
        <div className="completed-deliveries__stat">
          <span className="completed-deliveries__stat-value">{withProofCount}</span>
          <span className="completed-deliveries__stat-label">With Proof</span>
        </div>
        <div className="completed-deliveries__stat">
          <span className="completed-deliveries__stat-value">
            {completedShipments.reduce((sum, s) => sum + (s.deliveryCharge || 0), 0).toLocaleString()}
          </span>
          <span className="completed-deliveries__stat-label">Total Revenue</span>
        </div>
        <div className="completed-deliveries__stat">
          <span className="completed-deliveries__stat-value">
            {completedShipments.length > 0
              ? Math.round(withProofCount / completedShipments.length * 100)
              : 0}%
          </span>
          <span className="completed-deliveries__stat-label">Proof Rate</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="completed-deliveries__toolbar">
        <div className="completed-deliveries__search">
          <Search className="completed-deliveries__search-icon" size={18} />
          <input
            type="search"
            className="completed-deliveries__search-input"
            placeholder="Search by tracking number, order ID, carrier, partner..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            aria-label="Search completed deliveries"
          />
        </div>

        <div className="completed-deliveries__filters">
          <button
            className={`completed-deliveries__filter-btn ${showFilters ? 'completed-deliveries__filter-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="completed-deliveries__filter-panel">
              <div className="completed-deliveries__filter-group">
                <label className="completed-deliveries__filter-label">Sort By</label>
                <select
                  className="completed-deliveries__filter-select"
                  value={sortConfig.key}
                  onChange={(e) => { setSortConfig(prev => ({ ...prev, key: e.target.value })); setCurrentPage(1); }}
                >
                  <option value="actualDeliveryDate">Delivery Date (Newest First)</option>
                  <option value="createdAt">Date Created</option>
                  <option value="partnerName">Partner Name</option>
                  <option value="deliveryCharge">Amount (High to Low)</option>
                  <option value="deliveryAddress.city">Delivery City</option>
                </select>
              </div>
              <div className="completed-deliveries__filter-group">
                <label className="completed-deliveries__filter-label">Proof Type</label>
                <select className="completed-deliveries__filter-select">
                  <option value="">All Proof Types</option>
                  <option value="signature">Signature Only</option>
                  <option value="otp">OTP Verified</option>
                  <option value="photo">With Photos</option>
                  <option value="note">With Notes</option>
                  <option value="none">No Proof</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="completed-deliveries__table-container">
        <table className="completed-deliveries__table" role="grid">
          <thead>
            <tr className="completed-deliveries__thead-row">
              <th className="completed-deliveries__th completed-deliveries__th--checkbox" scope="col">
                <input
                  type="checkbox"
                  checked={selectedIds.size === paginatedShipments.length && paginatedShipments.length > 0}
                  ref={(element) => {
                    if (element) element.indeterminate = selectedIds.size > 0 && selectedIds.size < paginatedShipments.length;
                  }}
                  onChange={handleSelectAll}
                  aria-label="Select all shipments"
                />
              </th>
              <th className="completed-deliveries__th" scope="col">
                <button className="completed-deliveries__sort-btn" onClick={() => handleSort('trackingNumber')}>
                  Tracking Number
                  {sortConfig.key === 'trackingNumber' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="completed-deliveries__th" scope="col">
                <button className="completed-deliveries__sort-btn" onClick={() => handleSort('orderId')}>
                  Order ID
                  {sortConfig.key === 'orderId' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="completed-deliveries__th" scope="col">Status</th>
              <th className="completed-deliveries__th" scope="col">
                <button className="completed-deliveries__sort-btn" onClick={() => handleSort('partnerName')}>
                  Partner
                  {sortConfig.key === 'partnerName' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="completed-deliveries__th" scope="col">Delivery Location</th>
              <th className="completed-deliveries__th" scope="col">
                <button className="completed-deliveries__sort-btn" onClick={() => handleSort('actualDeliveryDate')}>
                  Dates
                  {sortConfig.key === 'actualDeliveryDate' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="completed-deliveries__th" scope="col">Proof</th>
              <th className="completed-deliveries__th" scope="col">
                <button className="completed-deliveries__sort-btn" onClick={() => handleSort('deliveryCharge')}>
                  Amount
                  {sortConfig.key === 'deliveryCharge' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="completed-deliveries__th completed-deliveries__th--actions" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="completed-deliveries__tbody">
            {paginatedShipments.length === 0 ? (
              <tr>
                <td colSpan={10} className="completed-deliveries__empty">
                  <CheckCircle2 size={48} />
                  <p>No completed deliveries</p>
                  <span>Delivered shipments will appear here</span>
                </td>
              </tr>
            ) : (
              paginatedShipments.map(shipment => (
                <ShipmentRow
                  key={shipment.id}
                  shipment={shipment}
                  onView={handleView}
                  onDownloadProof={handleDownloadProof}
                  isSelected={selectedIds.has(shipment.id)}
                  onSelect={handleSelect}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="completed-deliveries__pagination" role="navigation" aria-label="Pagination">
          <button
            className="completed-deliveries__page-btn"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            ««
          </button>
          <button
            className="completed-deliveries__page-btn"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            «
          </button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) pageNum = i + 1;
            else if (currentPage <= 3) pageNum = i + 1;
            else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
            else pageNum = currentPage - 2 + i;
            return (
              <button
                key={pageNum}
                className={`completed-deliveries__page-btn completed-deliveries__page-btn--number ${currentPage === pageNum ? 'completed-deliveries__page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
                aria-label={`Page ${pageNum}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="completed-deliveries__page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            »
          </button>
          <button
            className="completed-deliveries__page-btn"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            »»
          </button>

          <span className="completed-deliveries__pagination-info">
            Page {currentPage} of {totalPages} ({completedShipments.length} total)
          </span>
        </div>
      )}

      {/* Proof Modal */}
      <ProofModal
        shipment={proofModalShipment}
        onClose={() => setProofModalShipment(null)}
      />
    </div>
  );
}

export default CompletedDeliveries;