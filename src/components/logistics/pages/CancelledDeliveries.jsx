import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogistics } from '../../../context/LogisticsContext';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Truck,
  Eye,
  AlertCircle,
  Clock,
  RotateCcw,
  DollarSign,
  Package,
  XCircle,
} from 'lucide-react';
import './CancelledDeliveries.css';

const CANCELLATION_REASONS = [
  { id: 'customer_requested', label: 'Customer Requested', category: 'Customer' },
  { id: 'out_of_stock', label: 'Out of Stock', category: 'Inventory' },
  { id: 'address_issue', label: 'Address Issue', category: 'Logistics' },
  { id: 'payment_failed', label: 'Payment Failed', category: 'Payment' },
  { id: 'partner_unavailable', label: 'Partner Unavailable', category: 'Partner' },
  { id: 'weather_delay', label: 'Weather Delay', category: 'External' },
  { id: 'duplicate_order', label: 'Duplicate Order', category: 'System' },
  { id: 'other', label: 'Other', category: 'Other' },
];

const REFUND_STATUSES = {
  pending: 'Pending',
  processed: 'Processed',
  failed: 'Failed',
  not_applicable: 'Not Applicable',
};

const REFUND_STATUS_COLORS = {
  pending: 'warning',
  processed: 'success',
  failed: 'error',
  not_applicable: 'muted',
};

const ITEMS_PER_PAGE = 15;

function StatusBadge({ status }) {
  return (
    <span className="cancelled-deliveries__status-badge">
      <XCircle size={12} />
      Cancelled
    </span>
  );
}

function ReasonBadge({ reason }) {
  const reasonData = CANCELLATION_REASONS.find(r => r.id === reason);
  const label = reasonData ? reasonData.label : reason;
  return (
    <span className="cancelled-deliveries__reason-badge">
      <AlertCircle size={10} />
      {label}
    </span>
  );
}

function RefundStatusBadge({ status }) {
  const label = REFUND_STATUSES[status] || status;
  const color = REFUND_STATUS_COLORS[status] || 'muted';
  return (
    <span className={`cancelled-deliveries__refund-status cancelled-deliveries__refund-status--${status}`}>
      <DollarSign size={10} />
      {label}
    </span>
  );
}

function ShipmentRow({ shipment, onView, onReorder, isSelected, onSelect }) {
  const cancellationDate = useMemo(() => {
    if (!shipment.cancelledAt) return '-';
    return new Date(shipment.cancelledAt).toLocaleDateString();
  }, [shipment.cancelledAt]);

  const refundAmount = shipment.refundAmount || 0;

  return (
    <tr className={`cancelled-deliveries__row ${isSelected ? 'cancelled-deliveries__row--selected' : ''}`}>
      <td className="cancelled-deliveries__cell cancelled-deliveries__cell--checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => { e.stopPropagation(); onSelect(shipment.id); }}
          aria-label={`Select shipment ${shipment.trackingNumber}`}
        />
      </td>
      <td className="cancelled-deliveries__cell">
        <div className="cancelled-deliveries__tracking">
          <span className="cancelled-deliveries__tracking-number">{shipment.trackingNumber}</span>
          <span className="cancelled-deliveries__tracking-carrier">{shipment.carrier}</span>
        </div>
      </td>
      <td className="cancelled-deliveries__cell">
        <div className="cancelled-deliveries__order">
          <span className="cancelled-deliveries__order-id">{shipment.orderId}</span>
          {shipment.farmerIds.length > 1 && (
            <span className="cancelled-deliveries__multi-farmer" title={`${shipment.farmerIds.length} farmers`}>
              <Package size={12} />
              {shipment.farmerIds.length} farmers
            </span>
          )}
        </div>
      </td>
      <td className="cancelled-deliveries__cell">
        <StatusBadge status={shipment.status} />
      </td>
      <td className="cancelled-deliveries__cell">
        <div className="cancelled-deliveries__reason">
          <div className="cancelled-deliveries__reason-main">
            <ReasonBadge reason={shipment.cancellationReason} />
          </div>
          {shipment.cancellationNote && (
            <div className="cancelled-deliveries__reason-detail">{shipment.cancellationNote}</div>
          )}
        </div>
      </td>
      <td className="cancelled-deliveries__cell">
        <div className="cancelled-deliveries__refund">
          <span className="cancelled-deliveries__refund-amount">₹{refundAmount.toLocaleString()}</span>
          <RefundStatusBadge status={shipment.refundStatus || 'not_applicable'} />
        </div>
      </td>
      <td className="cancelled-deliveries__cell">
        <div className="cancelled-deliveries__timeline">
          <div className="cancelled-deliveries__timeline-item">
            <span className="cancelled-deliveries__timeline-dot cancelled-deliveries__timeline-dot--cancelled" />
            <span>Cancelled: {cancellationDate}</span>
          </div>
          {shipment.refundProcessedAt && (
            <div className="cancelled-deliveries__timeline-item">
              <span className="cancelled-deliveries__timeline-dot" style={{ background: 'var(--color-success)' }} />
              <span>Refunded: {new Date(shipment.refundProcessedAt).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </td>
      <td className="cancelled-deliveries__cell cancelled-deliveries__cell--actions">
        <div className="cancelled-deliveries__action-buttons">
          <button
            className="cancelled-deliveries__btn cancelled-deliveries__btn--secondary"
            onClick={(e) => { e.stopPropagation(); onView(shipment); }}
            title="View Details"
          >
            <Eye size={16} />
          </button>
          {shipment.refundStatus === 'pending' && (
            <button
              className="cancelled-deliveries__btn cancelled-deliveries__btn--primary"
              onClick={(e) => { e.stopPropagation(); alert(`Process refund for ${shipment.trackingNumber}`); }}
              title="Process Refund"
            >
              <DollarSign size={16} />
              <span>Refund</span>
            </button>
          )}
          <button
            className="cancelled-deliveries__btn cancelled-deliveries__btn--secondary"
            onClick={(e) => { e.stopPropagation(); onReorder(shipment); }}
            title="Reorder"
          >
            <RotateCcw size={16} />
            <span>Reorder</span>
          </button>
        </div>
      </td>
    </tr>
  );
}

function CancelledDeliveries() {
  const { shipments } = useLogistics();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [reasonFilter, setReasonFilter] = useState('all');
  const [refundFilter, setRefundFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'cancelledAt', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [viewModal, setViewModal] = useState(null);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const cancelledShipments = useMemo(() => {
    let result = shipments.filter(s => s.status === 'cancelled');

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.trackingNumber.toLowerCase().includes(query) ||
        s.orderId.toLowerCase().includes(query) ||
        s.carrier?.toLowerCase().includes(query)
      );
    }

    if (reasonFilter !== 'all') {
      result = result.filter(s => s.cancellationReason === reasonFilter);
    }

    if (refundFilter !== 'all') {
      result = result.filter(s => s.refundStatus === refundFilter);
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (['createdAt', 'updatedAt', 'cancelledAt', 'refundProcessedAt'].includes(sortConfig.key)) {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [shipments, searchQuery, reasonFilter, refundFilter, sortConfig]);

  const totalPages = Math.ceil(cancelledShipments.length / ITEMS_PER_PAGE);
  const paginatedShipments = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return cancelledShipments.slice(start, start + ITEMS_PER_PAGE);
  }, [cancelledShipments, currentPage]);

  const handleView = useCallback((shipment) => {
    setViewModal(shipment);
  }, []);

  const handleReorder = useCallback((shipment) => {
    // Navigate to create new order with same details
    alert(`Reorder functionality for ${shipment.orderId} - would create new order with same items`);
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

  const stats = useMemo(() => {
    const total = cancelledShipments.length;
    const totalRefunded = cancelledShipments
      .filter(s => s.refundStatus === 'processed')
      .reduce((sum, s) => sum + (s.refundAmount || 0), 0);
    const pendingRefunds = cancelledShipments.filter(s => s.refundStatus === 'pending').length;
    const avgRefundTime = cancelledShipments
      .filter(s => s.refundStatus === 'processed' && s.cancelledAt && s.refundProcessedAt)
      .reduce((sum, s) => sum + (new Date(s.refundProcessedAt) - new Date(s.cancelledAt)) / (1000 * 60 * 60 * 24), 0);
    return {
      total,
      totalRefunded,
      pendingRefunds,
      avgRefundDays: cancelledShipments.filter(s => s.refundStatus === 'processed').length > 0
        ? Math.round(avgRefundTime / cancelledShipments.filter(s => s.refundStatus === 'processed').length * 10) / 10
        : 0,
    };
  }, [cancelledShipments]);

  return (
    <div className="cancelled-deliveries" role="main">
      <div className="cancelled-deliveries__header">
        <div className="cancelled-deliveries__header-left">
          <h1 className="cancelled-deliveries__title">Cancelled Deliveries</h1>
          <p className="cancelled-deliveries__subtitle">
            Shipments cancelled before or during delivery
            {stats.pendingRefunds > 0 && (
              <span className="cancelled-deliveries__urgent-badge">
                <AlertCircle size={14} /> {stats.pendingRefunds} pending refunds
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="cancelled-deliveries__stats">
        <div className="cancelled-deliveries__stat">
          <span className="cancelled-deliveries__stat-value">{stats.total}</span>
          <span className="cancelled-deliveries__stat-label">Total Cancelled</span>
        </div>
        <div className="cancelled-deliveries__stat">
          <span className="cancelled-deliveries__stat-value">₹{stats.totalRefunded.toLocaleString()}</span>
          <span className="cancelled-deliveries__stat-label">Total Refunded</span>
        </div>
        <div className="cancelled-deliveries__stat">
          <span className="cancelled-deliveries__stat-value">{stats.pendingRefunds}</span>
          <span className="cancelled-deliveries__stat-label">Pending Refunds</span>
        </div>
        <div className="cancelled-deliveries__stat">
          <span className="cancelled-deliveries__stat-value">{stats.avgRefundDays || '-'} days</span>
          <span className="cancelled-deliveries__stat-label">Avg Refund Time</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="cancelled-deliveries__toolbar">
        <div className="cancelled-deliveries__search">
          <Search className="cancelled-deliveries__search-icon" size={18} />
          <input
            type="search"
            className="cancelled-deliveries__search-input"
            placeholder="Search by tracking number, order ID, carrier..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            aria-label="Search cancelled deliveries"
          />
        </div>

        <div className="cancelled-deliveries__filters">
          <button
            className={`cancelled-deliveries__filter-btn ${showFilters ? 'cancelled-deliveries__filter-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="cancelled-deliveries__filter-panel">
              <div className="cancelled-deliveries__filter-group">
                <label className="cancelled-deliveries__filter-label">Cancellation Reason</label>
                <select
                  className="cancelled-deliveries__filter-select"
                  value={reasonFilter}
                  onChange={(e) => { setReasonFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="all">All Reasons</option>
                  {CANCELLATION_REASONS.map(r => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div className="cancelled-deliveries__filter-group">
                <label className="cancelled-deliveries__filter-label">Refund Status</label>
                <select
                  className="cancelled-deliveries__filter-select"
                  value={refundFilter}
                  onChange={(e) => { setRefundFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="all">All Statuses</option>
                  {Object.entries(REFUND_STATUSES).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="cancelled-deliveries__filter-group">
                <label className="cancelled-deliveries__filter-label">Sort By</label>
                <select
                  className="cancelled-deliveries__filter-select"
                  value={sortConfig.key}
                  onChange={(e) => { setSortConfig(prev => ({ ...prev, key: e.target.value })); setCurrentPage(1); }}
                >
                  <option value="cancelledAt">Cancellation Date (Newest First)</option>
                  <option value="createdAt">Order Date</option>
                  <option value="refundProcessedAt">Refund Date</option>
                  <option value="refundAmount">Refund Amount</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="cancelled-deliveries__table-container">
        <table className="cancelled-deliveries__table" role="grid">
          <thead>
            <tr className="cancelled-deliveries__thead-row">
              <th className="cancelled-deliveries__th cancelled-deliveries__th--checkbox" scope="col">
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
              <th className="cancelled-deliveries__th" scope="col">
                <button className="cancelled-deliveries__sort-btn" onClick={() => handleSort('trackingNumber')}>
                  Tracking Number
                  {sortConfig.key === 'trackingNumber' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="cancelled-deliveries__th" scope="col">
                <button className="cancelled-deliveries__sort-btn" onClick={() => handleSort('orderId')}>
                  Order ID
                  {sortConfig.key === 'orderId' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="cancelled-deliveries__th" scope="col">Status</th>
              <th className="cancelled-deliveries__th" scope="col">Cancellation Reason</th>
              <th className="cancelled-deliveries__th" scope="col">
                <button className="cancelled-deliveries__sort-btn" onClick={() => handleSort('refundAmount')}>
                  Refund
                  {sortConfig.key === 'refundAmount' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="cancelled-deliveries__th" scope="col">Timeline</th>
              <th className="cancelled-deliveries__th cancelled-deliveries__th--actions" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="cancelled-deliveries__tbody">
            {paginatedShipments.length === 0 ? (
              <tr>
                <td colSpan={8} className="cancelled-deliveries__empty">
                  <XCircle size={48} />
                  <p>No cancelled deliveries</p>
                  <span>All shipments are active, completed, or pending</span>
                </td>
              </tr>
            ) : (
              paginatedShipments.map(shipment => (
                <ShipmentRow
                  key={shipment.id}
                  shipment={shipment}
                  onView={handleView}
                  onReorder={handleReorder}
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
        <div className="cancelled-deliveries__pagination" role="navigation" aria-label="Pagination">
          <button
            className="cancelled-deliveries__page-btn"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            ««
          </button>
          <button
            className="cancelled-deliveries__page-btn"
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
                className={`cancelled-deliveries__page-btn cancelled-deliveries__page-btn--number ${currentPage === pageNum ? 'cancelled-deliveries__page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
                aria-label={`Page ${pageNum}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="cancelled-deliveries__page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            »
          </button>
          <button
            className="cancelled-deliveries__page-btn"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            »»
          </button>

          <span className="cancelled-deliveries__pagination-info">
            Page {currentPage} of {totalPages} ({cancelledShipments.length} total)
          </span>
        </div>
      )}

      {/* View Modal */}
      {viewModal && (
        <div className="cancelled-deliveries__modal-overlay" onClick={() => setViewModal(null)}>
          <div className="cancelled-deliveries__modal" onClick={e => e.stopPropagation()}>
            <div className="cancelled-deliveries__modal-header">
              <h2 className="cancelled-deliveries__modal-title">Cancelled Shipment Details</h2>
              <button className="cancelled-deliveries__modal-close" onClick={() => setViewModal(null)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="cancelled-deliveries__modal-body">
              <div className="cancelled-deliveries__modal-grid">
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Tracking Number</label>
                  <div className="cancelled-deliveries__modal-value">{viewModal.trackingNumber}</div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Order ID</label>
                  <div className="cancelled-deliveries__modal-value">{viewModal.orderId}</div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Carrier</label>
                  <div className="cancelled-deliveries__modal-value">{viewModal.carrier}</div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Cancellation Reason</label>
                  <div className="cancelled-deliveries__modal-value">
                    <ReasonBadge reason={viewModal.cancellationReason} />
                  </div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Cancellation Note</label>
                  <div className="cancelled-deliveries__modal-value">{viewModal.cancellationNote || 'No note provided'}</div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Refund Amount</label>
                  <div className="cancelled-deliveries__modal-value">₹{(viewModal.refundAmount || 0).toLocaleString()}</div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Refund Status</label>
                  <div className="cancelled-deliveries__modal-value">
                    <RefundStatusBadge status={viewModal.refundStatus || 'not_applicable'} />
                  </div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Cancelled At</label>
                  <div className="cancelled-deliveries__modal-value">
                    {viewModal.cancelledAt ? new Date(viewModal.cancelledAt).toLocaleString() : '-'}
                  </div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Refund Processed At</label>
                  <div className="cancelled-deliveries__modal-value">
                    {viewModal.refundProcessedAt ? new Date(viewModal.refundProcessedAt).toLocaleString() : '-'}
                  </div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Created At</label>
                  <div className="cancelled-deliveries__modal-value">
                    {viewModal.createdAt ? new Date(viewModal.createdAt).toLocaleString() : '-'}
                  </div>
                </div>
                <div className="cancelled-deliveries__modal-section">
                  <label className="cancelled-deliveries__modal-label">Farmers</label>
                  <div className="cancelled-deliveries__modal-value">{viewModal.farmerIds.length} farmer(s)</div>
                </div>
              </div>
            </div>
            <div className="cancelled-deliveries__modal-footer">
              <button
                className="cancelled-deliveries__btn cancelled-deliveries__btn--secondary"
                onClick={() => setViewModal(null)}
              >
                Close
              </button>
              {viewModal.refundStatus === 'pending' && (
                <button
                  className="cancelled-deliveries__btn cancelled-deliveries__btn--primary"
                  onClick={() => alert(`Process refund for ${viewModal.trackingNumber}`)}
                >
                  <DollarSign size={16} />
                  Process Refund
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CancelledDeliveries;