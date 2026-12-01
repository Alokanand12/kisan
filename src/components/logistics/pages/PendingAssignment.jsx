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
  MapPin,
  Package,
  AlertCircle,
  Clock,
} from 'lucide-react';
import './PendingAssignment.css';

const STATUS_LABELS = {
  order_placed: 'Order Placed',
  order_confirmed: 'Order Confirmed',
};

const STATUS_COLORS = {
  order_placed: '#6B7280',
  order_confirmed: '#3B82F6',
};

const ITEMS_PER_PAGE = 15;

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || '#6B7280';
  const label = STATUS_LABELS[status] || status;
  return (
    <span
      className="pending-assignment__status-badge"
      style={{ background: `${color}15`, color }}
    >
      {label}
    </span>
  );
}

function ShipmentRow({ shipment, onView, onAssign, isSelected, onSelect }) {
  const timeWaiting = useMemo(() => {
    const created = new Date(shipment.createdAt);
    const now = new Date();
    const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  }, [shipment.createdAt]);

  return (
    <tr className={`pending-assignment__row ${isSelected ? 'pending-assignment__row--selected' : ''}`}>
      <td className="pending-assignment__cell pending-assignment__cell--checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => { e.stopPropagation(); onSelect(shipment.id); }}
          aria-label={`Select shipment ${shipment.trackingNumber}`}
        />
      </td>
      <td className="pending-assignment__cell">
        <div className="pending-assignment__tracking">
          <span className="pending-assignment__tracking-number">{shipment.trackingNumber}</span>
          <span className="pending-assignment__tracking-carrier">{shipment.carrier}</span>
        </div>
      </td>
      <td className="pending-assignment__cell">
        <div className="pending-assignment__order">
          <span className="pending-assignment__order-id">{shipment.orderId}</span>
          {shipment.farmerIds.length > 1 && (
            <span className="pending-assignment__multi-farmer" title={`${shipment.farmerIds.length} farmers`}>
              <Package size={12} />
              {shipment.farmerIds.length} farmers
            </span>
          )}
        </div>
      </td>
      <td className="pending-assignment__cell">
        <StatusBadge status={shipment.status} />
      </td>
      <td className="pending-assignment__cell">
        <div className="pending-assignment__address">
          <div className="pending-assignment__address-item">
            <MapPin size={14} className="pending-assignment__address-icon" />
            <span className="pending-assignment__address-label">Pickup:</span>
            <span className="pending-assignment__address-value">{shipment.pickupAddress?.city}, {shipment.pickupAddress?.state}</span>
          </div>
          <div className="pending-assignment__address-item">
            <MapPin size={14} className="pending-assignment__address-icon" />
            <span className="pending-assignment__address-label">Delivery:</span>
            <span className="pending-assignment__address-value">{shipment.deliveryAddress?.city}, {shipment.deliveryAddress?.state}</span>
          </div>
        </div>
      </td>
      <td className="pending-assignment__cell">
        <div className="pending-assignment__waiting">
          <Clock size={14} />
          <span>Waiting: {timeWaiting}</span>
        </div>
      </td>
      <td className="pending-assignment__cell">
        <div className="pending-assignment__amount">₹{shipment.deliveryCharge?.toLocaleString() || '0'}</div>
      </td>
      <td className="pending-assignment__cell pending-assignment__cell--actions">
        <div className="pending-assignment__action-buttons">
          <button
            className="pending-assignment__btn pending-assignment__btn--primary"
            onClick={(e) => { e.stopPropagation(); onAssign(shipment); }}
            title="Assign Partner"
          >
            <Truck size={16} />
            <span>Assign</span>
          </button>
          <button
            className="pending-assignment__btn pending-assignment__btn--secondary"
            onClick={(e) => { e.stopPropagation(); onView(shipment); }}
            title="View Details"
          >
            <Eye size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function PendingAssignment() {
  const { shipments } = useLogistics();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'asc' }); // Oldest first for priority
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const pendingShipments = useMemo(() => {
    let result = shipments.filter((shipment) => ['order_placed', 'order_confirmed'].includes(shipment.status));

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.trackingNumber.toLowerCase().includes(query) ||
        s.orderId.toLowerCase().includes(query) ||
        s.carrier?.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === 'createdAt') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [shipments, searchQuery, sortConfig]);

  const totalPages = Math.ceil(pendingShipments.length / ITEMS_PER_PAGE);
  const paginatedShipments = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return pendingShipments.slice(start, start + ITEMS_PER_PAGE);
  }, [pendingShipments, currentPage]);

  const handleView = useCallback((shipment) => {
    navigate(`/admin/logistics/shipments/${shipment.id}`);
  }, [navigate]);

  const handleAssign = useCallback((shipment) => {
    navigate(`/admin/logistics/dispatch?shipment=${encodeURIComponent(shipment.id)}`);
  }, [navigate]);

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

  const handleBulkAssign = useCallback(() => {
    if (selectedIds.size === 0) return;
    navigate(`/admin/logistics/dispatch?shipments=${Array.from(selectedIds).map(encodeURIComponent).join(',')}`);
    setSelectedIds(new Set());
  }, [navigate, selectedIds]);

  const urgentCount = pendingShipments.filter(s => {
    const hoursWaiting = (Date.now() - new Date(s.createdAt).getTime()) / (1000 * 60 * 60);
    return hoursWaiting > 24;
  }).length;

  return (
    <div className="pending-assignment" role="main">
      <div className="pending-assignment__header">
        <div className="pending-assignment__header-left">
          <h1 className="pending-assignment__title">Pending Assignment</h1>
          <p className="pending-assignment__subtitle">
            Shipments waiting for delivery partner assignment
            {urgentCount > 0 && (
              <span className="pending-assignment__urgent-badge">
                <AlertCircle size={14} /> {urgentCount} urgent ({'>'}24h)
              </span>
            )}
          </p>
        </div>
        <div className="pending-assignment__header-right">
          {selectedIds.size > 0 && (
            <button
              className="pending-assignment__btn pending-assignment__btn--primary"
              onClick={handleBulkAssign}
            >
              <Truck size={16} />
              <span>Bulk Assign ({selectedIds.size})</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="pending-assignment__stats">
        <div className="pending-assignment__stat">
          <span className="pending-assignment__stat-value">{pendingShipments.length}</span>
          <span className="pending-assignment__stat-label">Total Pending</span>
        </div>
        <div className="pending-assignment__stat">
          <span className="pending-assignment__stat-value">{urgentCount}</span>
          <span className="pending-assignment__stat-label">Urgent ({'>'}24h)</span>
        </div>
        <div className="pending-assignment__stat">
          <span className="pending-assignment__stat-value">
            {pendingShipments.reduce((sum, s) => sum + (s.deliveryCharge || 0), 0).toLocaleString()}
          </span>
          <span className="pending-assignment__stat-label">Total Value</span>
        </div>
        <div className="pending-assignment__stat">
          <span className="pending-assignment__stat-value">
            {pendingShipments.length > 0
              ? Math.round(pendingShipments.reduce((sum, s) => sum + (Date.now() - new Date(s.createdAt).getTime()) / (1000 * 60 * 60), 0) / pendingShipments.length)
              : 0}h
          </span>
          <span className="pending-assignment__stat-label">Avg Wait Time</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="pending-assignment__toolbar">
        <div className="pending-assignment__search">
          <Search className="pending-assignment__search-icon" size={18} />
          <input
            type="search"
            className="pending-assignment__search-input"
            placeholder="Search by tracking number, order ID, carrier..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            aria-label="Search pending shipments"
          />
        </div>

        <div className="pending-assignment__filters">
          <button
            className={`pending-assignment__filter-btn ${showFilters ? 'pending-assignment__filter-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="pending-assignment__filter-panel">
              <div className="pending-assignment__filter-group">
                <label className="pending-assignment__filter-label">Sort By</label>
                <select
                  className="pending-assignment__filter-select"
                  value={sortConfig.key}
                  onChange={(e) => { setSortConfig(prev => ({ ...prev, key: e.target.value })); setCurrentPage(1); }}
                >
                  <option value="createdAt">Date Created (Oldest First)</option>
                  <option value="deliveryCharge">Delivery Charge (High to Low)</option>
                  <option value="pickupAddress.city">Pickup City</option>
                  <option value="deliveryAddress.city">Delivery City</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="pending-assignment__table-container">
        <table className="pending-assignment__table" role="grid">
          <thead>
            <tr className="pending-assignment__thead-row">
              <th className="pending-assignment__th pending-assignment__th--checkbox" scope="col">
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
              <th className="pending-assignment__th" scope="col">
                <button className="pending-assignment__sort-btn" onClick={() => handleSort('trackingNumber')}>
                  Tracking Number
                  {sortConfig.key === 'trackingNumber' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="pending-assignment__th" scope="col">
                <button className="pending-assignment__sort-btn" onClick={() => handleSort('orderId')}>
                  Order ID
                  {sortConfig.key === 'orderId' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="pending-assignment__th" scope="col">Status</th>
              <th className="pending-assignment__th" scope="col">Route</th>
              <th className="pending-assignment__th" scope="col">
                <button className="pending-assignment__sort-btn" onClick={() => handleSort('createdAt')}>
                  Waiting Time
                  {sortConfig.key === 'createdAt' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="pending-assignment__th" scope="col">
                <button className="pending-assignment__sort-btn" onClick={() => handleSort('deliveryCharge')}>
                  Amount
                  {sortConfig.key === 'deliveryCharge' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="pending-assignment__th pending-assignment__th--actions" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="pending-assignment__tbody">
            {paginatedShipments.length === 0 ? (
              <tr>
                <td colSpan={8} className="pending-assignment__empty">
                  <Package size={48} />
                  <p>No pending assignments</p>
                  <span>All shipments have been assigned to partners</span>
                </td>
              </tr>
            ) : (
              paginatedShipments.map(shipment => (
                <ShipmentRow
                  key={shipment.id}
                  shipment={shipment}
                  onView={handleView}
                  onAssign={handleAssign}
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
        <div className="pending-assignment__pagination" role="navigation" aria-label="Pagination">
          <button
            className="pending-assignment__page-btn"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            ««
          </button>
          <button
            className="pending-assignment__page-btn"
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
                className={`pending-assignment__page-btn pending-assignment__page-btn--number ${currentPage === pageNum ? 'pending-assignment__page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
                aria-label={`Page ${pageNum}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="pending-assignment__page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            »
          </button>
          <button
            className="pending-assignment__page-btn"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            »»
          </button>

          <span className="pending-assignment__pagination-info">
            Page {currentPage} of {totalPages} ({pendingShipments.length} total)
          </span>
        </div>
      )}
    </div>
  );
}

export default PendingAssignment;