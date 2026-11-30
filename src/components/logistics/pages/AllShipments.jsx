import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogistics } from '../../../context/LogisticsContext';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Edit,
  Truck,
  Eye,
  Check,
  X,
  RotateCcw,
  AlertTriangle,
  Package,
  Download,
  RefreshCw,
} from 'lucide-react';
import './AllShipments.css';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending_assignment', label: 'Pending Assignment' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
  { value: 'failed', label: 'Failed' },
  { value: 'on_hold', label: 'On Hold' },
];

const STATUS_COLORS = {
  pending_assignment: '#F59E0B',
  assigned: '#3B82F6',
  picked_up: '#8B5CF6',
  in_transit: '#06B6D4',
  out_for_delivery: '#F97316',
  delivered: '#10B981',
  completed: '#059669',
  cancelled: '#EF4444',
  returned: '#6366F1',
  failed: '#DC2626',
  on_hold: '#6B7280',
};

const STATUS_LABELS = {
  pending_assignment: 'Pending Assignment',
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
  returned: 'Returned',
  failed: 'Failed',
  on_hold: 'On Hold',
};

const ITEMS_PER_PAGE = 15;

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || '#6B7280';
  const label = STATUS_LABELS[status] || status;
  return (
    <span
      className="all-shipments__status-badge"
      style={{ background: `${color}15`, color }}
    >
      {label}
    </span>
  );
}

function ActionDropdown({ shipment, onAssign, onView, onUpdateStatus, onCancel }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const validTransitions = {
    pending_assignment: ['assigned', 'cancelled', 'on_hold'],
    assigned: ['picked_up', 'cancelled', 'on_hold'],
    picked_up: ['in_transit', 'cancelled', 'returned', 'on_hold'],
    in_transit: ['out_for_delivery', 'cancelled', 'returned', 'on_hold'],
    out_for_delivery: ['delivered', 'failed', 'returned', 'on_hold'],
    delivered: ['completed', 'returned'],
    completed: ['returned'],
    cancelled: [],
    returned: [],
    failed: ['returned', 'cancelled'],
    on_hold: ['pending_assignment', 'assigned', 'cancelled'],
  };

  const availableTransitions = validTransitions[shipment.status] || [];

  return (
    <div className="all-shipments__action-dropdown" ref={dropdownRef}>
      <button
        className="all-shipments__action-btn"
        onClick={() => setOpen(!open)}
        aria-label="Actions"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div className="all-shipments__dropdown-menu" role="menu">
          <button
            className="all-shipments__dropdown-item"
            role="menuitem"
            onClick={() => { onView(shipment); setOpen(false); }}
          >
            <Eye size={16} />
            <span>View Details</span>
          </button>

          {shipment.status === 'pending_assignment' && (
            <button
              className="all-shipments__dropdown-item"
              role="menuitem"
              onClick={() => { onAssign(shipment); setOpen(false); }}
            >
              <Truck size={16} />
              <span>Assign Partner</span>
            </button>
          )}

          {availableTransitions.length > 0 && (
            <>
              <div className="all-shipments__dropdown-divider" />
              <div className="all-shipments__dropdown-section">
                <span className="all-shipments__dropdown-section-label">Update Status</span>
                {availableTransitions.map(nextStatus => (
                  <button
                    key={nextStatus}
                    className="all-shipments__dropdown-item"
                    role="menuitem"
                    onClick={() => { onUpdateStatus(shipment.id, nextStatus); setOpen(false); }}
                  >
                    <span className="all-shipments__status-dot" style={{ background: STATUS_COLORS[nextStatus] }} />
                    <span>{STATUS_LABELS[nextStatus]}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {['delivered', 'completed'].includes(shipment.status) && (
            <>
              <div className="all-shipments__dropdown-divider" />
              <button
                className="all-shipments__dropdown-item all-shipments__dropdown-item--danger"
                role="menuitem"
                onClick={() => { onCancel(shipment.id); setOpen(false); }}
              >
                <RotateCcw size={16} />
                <span>Mark as Returned</span>
              </button>
            </>
          )}

          {shipment.status === 'failed' && (
            <>
              <div className="all-shipments__dropdown-divider" />
              <button
                className="all-shipments__dropdown-item"
                role="menuitem"
                onClick={() => { onUpdateStatus(shipment.id, 'returned'); setOpen(false); }}
              >
                <RotateCcw size={16} />
                <span>Mark as Returned</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ShipmentRow({ shipment, onView, onAssign, onUpdateStatus, onCancel, isSelected, onSelect }) {
  const statusColor = STATUS_COLORS[shipment.status] || '#6B7280';

  return (
    <tr className={`all-shipments__row ${isSelected ? 'all-shipments__row--selected' : ''}`}>
      <td className="all-shipments__cell all-shipments__cell--checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => { e.stopPropagation(); onSelect(shipment.id); }}
          aria-label={`Select shipment ${shipment.trackingNumber}`}
        />
      </td>
      <td className="all-shipments__cell">
        <div className="all-shipments__tracking">
          <span className="all-shipments__tracking-number">{shipment.trackingNumber}</span>
          <span className="all-shipments__tracking-carrier">{shipment.carrier}</span>
        </div>
      </td>
      <td className="all-shipments__cell">
        <div className="all-shipments__order">
          <span className="all-shipments__order-id">{shipment.orderId}</span>
          {shipment.farmerIds.length > 1 && (
            <span className="all-shipments__multi-farmer" title={`${shipment.farmerIds.length} farmers`}>
              <Package size={12} />
              {shipment.farmerIds.length} farmers
            </span>
          )}
        </div>
      </td>
      <td className="all-shipments__cell">
        <StatusBadge status={shipment.status} />
      </td>
      <td className="all-shipments__cell">
        <div className="all-shipments__partner">
          {shipment.partnerName ? (
            <>
              <span className="all-shipments__partner-name">{shipment.partnerName}</span>
              <span className="all-shipments__partner-vehicle">{shipment.partnerVehicle}</span>
            </>
          ) : (
            <span className="all-shipments__partner-unassigned">Unassigned</span>
          )}
        </div>
      </td>
      <td className="all-shipments__cell">
        <div className="all-shipments__address">
          <span className="all-shipments__address-from">{shipment.pickupAddress?.city}, {shipment.pickupAddress?.state}</span>
          <span className="all-shipments__address-arrow">→</span>
          <span className="all-shipments__address-to">{shipment.deliveryAddress?.city}, {shipment.deliveryAddress?.state}</span>
        </div>
      </td>
      <td className="all-shipments__cell">
        <div className="all-shipments__dates">
          <span className="all-shipments__date-created">Created: {new Date(shipment.createdAt).toLocaleDateString()}</span>
          {shipment.estimatedDeliveryDate && (
            <span className="all-shipments__date-estimated">Est: {new Date(shipment.estimatedDeliveryDate).toLocaleDateString()}</span>
          )}
        </div>
      </td>
      <td className="all-shipments__cell">
        <div className="all-shipments__amount">₹{shipment.deliveryCharge?.toLocaleString() || '0'}</div>
      </td>
      <td className="all-shipments__cell all-shipments__cell--actions">
        <ActionDropdown
          shipment={shipment}
          onAssign={onAssign}
          onView={onView}
          onUpdateStatus={onUpdateStatus}
          onCancel={onCancel}
        />
      </td>
    </tr>
  );
}

function AllShipments() {
  const { shipments, updateShipmentStatus, assignPartnerToShipment, getPartnerById, notifications } = useLogistics();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkAction, setBulkAction] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredShipments = useMemo(() => {
    let result = [...shipments];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.trackingNumber.toLowerCase().includes(query) ||
        s.orderId.toLowerCase().includes(query) ||
        s.partnerName?.toLowerCase().includes(query) ||
        s.carrier?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter) {
      result = result.filter(s => s.status === statusFilter);
    }

    // Date range filter
    if (dateRange.from) {
      const fromDate = new Date(dateRange.from);
      result = result.filter(s => new Date(s.createdAt) >= fromDate);
    }
    if (dateRange.to) {
      const toDate = new Date(dateRange.to);
      toDate.setHours(23, 59, 59, 999);
      result = result.filter(s => new Date(s.createdAt) <= toDate);
    }

    // Sort
    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === 'createdAt' || sortConfig.key === 'estimatedDeliveryDate') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [shipments, searchQuery, statusFilter, dateRange, sortConfig]);

  const totalPages = Math.ceil(filteredShipments.length / ITEMS_PER_PAGE);
  const paginatedShipments = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredShipments.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredShipments, currentPage]);

  const handleView = useCallback((shipment) => {
    navigate(`/admin/logistics/shipments/${shipment.id}`);
  }, [navigate]);

  const handleAssign = useCallback((shipment) => {
    // Open assignment modal - will be implemented
    console.log('Assign partner for:', shipment.id);
  }, []);

  const handleUpdateStatus = useCallback((shipmentId, newStatus) => {
    updateShipmentStatus(shipmentId, newStatus);
  }, [updateShipmentStatus]);

  const handleCancel = useCallback((shipmentId) => {
    updateShipmentStatus(shipmentId, 'cancelled');
  }, [updateShipmentStatus]);

  const handleSelect = useCallback((id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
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

  const handleBulkAction = useCallback(() => {
    if (!bulkAction || selectedIds.size === 0) return;

    selectedIds.forEach(id => {
      const shipment = shipments.find(s => s.id === id);
      if (!shipment) return;

      switch (bulkAction) {
        case 'assign':
          // Would open bulk assignment modal
          break;
        case 'cancel':
          updateShipmentStatus(id, 'cancelled');
          break;
        case 'hold':
          updateShipmentStatus(id, 'on_hold');
          break;
        case 'export':
          // Would trigger export
          break;
        default:
          break;
      }
    });
    setSelectedIds(new Set());
    setBulkAction('');
  }, [bulkAction, selectedIds, shipments, updateShipmentStatus]);

  const handleExport = useCallback(() => {
    const data = filteredShipments.map(s => ({
      'Tracking Number': s.trackingNumber,
      'Order ID': s.orderId,
      'Status': STATUS_LABELS[s.status],
      'Partner': s.partnerName || 'Unassigned',
      'Carrier': s.carrier,
      'Pickup': `${s.pickupAddress?.city}, ${s.pickupAddress?.state}`,
      'Delivery': `${s.deliveryAddress?.city}, ${s.deliveryAddress?.state}`,
      'Created': new Date(s.createdAt).toLocaleDateString(),
      'Estimated Delivery': s.estimatedDeliveryDate ? new Date(s.estimatedDeliveryDate).toLocaleDateString() : '',
      'Delivery Charge': s.deliveryCharge || 0,
    }));

    const csv = [
      Object.keys(data[0] || {}).join(','),
      ...data.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shipments-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredShipments]);

  return (
    <div className="all-shipments" role="main">
      <div className="all-shipments__header">
        <div className="all-shipments__header-left">
          <h1 className="all-shipments__title">All Shipments</h1>
          <p className="all-shipments__subtitle">Manage and track all shipments across the platform</p>
        </div>
        <div className="all-shipments__header-right">
          <button className="all-shipments__btn all-shipments__btn--secondary" onClick={handleExport}>
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button className="all-shipments__btn all-shipments__btn--primary" onClick={() => {}}>
            <RefreshCw size={16} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="all-shipments__toolbar">
        <div className="all-shipments__search">
          <Search className="all-shipments__search-icon" size={18} />
          <input
            type="search"
            className="all-shipments__search-input"
            placeholder="Search by tracking number, order ID, partner, carrier..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            aria-label="Search shipments"
          />
        </div>

        <div className="all-shipments__filters">
          <button
            className={`all-shipments__filter-btn ${showFilters ? 'all-shipments__filter-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            <span>Filters</span>
            {(statusFilter || dateRange.from || dateRange.to) && (
              <span className="all-shipments__filter-badge">
                {(statusFilter ? 1 : 0) + (dateRange.from ? 1 : 0) + (dateRange.to ? 1 : 0)}
              </span>
            )}
          </button>

          {showFilters && (
            <div className="all-shipments__filter-panel">
              <div className="all-shipments__filter-group">
                <label className="all-shipments__filter-label">Status</label>
                <select
                  className="all-shipments__filter-select"
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                >
                  {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div className="all-shipments__filter-group">
                <label className="all-shipments__filter-label">Date From</label>
                <input
                  type="date"
                  className="all-shipments__filter-input"
                  value={dateRange.from}
                  onChange={(e) => { setDateRange(prev => ({ ...prev, from: e.target.value })); setCurrentPage(1); }}
                />
              </div>
              <div className="all-shipments__filter-group">
                <label className="all-shipments__filter-label">Date To</label>
                <input
                  type="date"
                  className="all-shipments__filter-input"
                  value={dateRange.to}
                  onChange={(e) => { setDateRange(prev => ({ ...prev, to: e.target.value })); setCurrentPage(1); }}
                />
              </div>
              {(statusFilter || dateRange.from || dateRange.to) && (
                <button
                  className="all-shipments__clear-filters"
                  onClick={() => { setStatusFilter(''); setDateRange({ from: '', to: '' }); }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="all-shipments__table-container">
        <table className="all-shipments__table" role="grid">
          <thead>
            <tr className="all-shipments__thead-row">
              <th className="all-shipments__th all-shipments__th--checkbox" scope="col">
                <input
                  type="checkbox"
                  checked={selectedIds.size === paginatedShipments.length && paginatedShipments.length > 0}
                  indeterminate={selectedIds.size > 0 && selectedIds.size < paginatedShipments.length}
                  onChange={handleSelectAll}
                  aria-label="Select all shipments"
                />
              </th>
              <th className="all-shipments__th" scope="col">
                <button className="all-shipments__sort-btn" onClick={() => handleSort('trackingNumber')}>
                  Tracking Number
                  {sortConfig.key === 'trackingNumber' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="all-shipments__th" scope="col">
                <button className="all-shipments__sort-btn" onClick={() => handleSort('orderId')}>
                  Order ID
                  {sortConfig.key === 'orderId' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="all-shipments__th" scope="col">
                <button className="all-shipments__sort-btn" onClick={() => handleSort('status')}>
                  Status
                  {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="all-shipments__th" scope="col">
                <button className="all-shipments__sort-btn" onClick={() => handleSort('partnerName')}>
                  Partner
                  {sortConfig.key === 'partnerName' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="all-shipments__th" scope="col">Route</th>
              <th className="all-shipments__th" scope="col">
                <button className="all-shipments__sort-btn" onClick={() => handleSort('createdAt')}>
                  Dates
                  {sortConfig.key === 'createdAt' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="all-shipments__th" scope="col">
                <button className="all-shipments__sort-btn" onClick={() => handleSort('deliveryCharge')}>
                  Amount
                  {sortConfig.key === 'deliveryCharge' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="all-shipments__th all-shipments__th--actions" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="all-shipments__tbody">
            {paginatedShipments.length === 0 ? (
              <tr>
                <td colSpan={9} className="all-shipments__empty">
                  <Package size={48} />
                  <p>No shipments found</p>
                  <span>Try adjusting your search or filters</span>
                </td>
              </tr>
            ) : (
              paginatedShipments.map(shipment => (
                <ShipmentRow
                  key={shipment.id}
                  shipment={shipment}
                  onView={handleView}
                  onAssign={handleAssign}
                  onUpdateStatus={handleUpdateStatus}
                  onCancel={handleCancel}
                  isSelected={selectedIds.has(shipment.id)}
                  onSelect={handleSelect}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="all-shipments__bulk-bar">
          <span className="all-shipments__bulk-count">
            {selectedIds.size} shipment{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <div className="all-shipments__bulk-actions">
            <select
              className="all-shipments__bulk-select"
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value)}
              aria-label="Bulk action"
            >
              <option value="">Bulk Actions...</option>
              <option value="assign">Assign Partner</option>
              <option value="cancel">Cancel Shipments</option>
              <option value="hold">Put On Hold</option>
              <option value="export">Export Selected</option>
            </select>
            <button
              className="all-shipments__btn all-shipments__btn--primary"
              onClick={handleBulkAction}
              disabled={!bulkAction}
            >
              Apply
            </button>
            <button
              className="all-shipments__btn all-shipments__btn--ghost"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="all-shipments__pagination" role="navigation" aria-label="Pagination">
          <button
            className="all-shipments__page-btn"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            ««
          </button>
          <button
            className="all-shipments__page-btn"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            «
          </button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (currentPage <= 3) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = currentPage - 2 + i;
            }
            return (
              <button
                key={pageNum}
                className={`all-shipments__page-btn all-shipments__page-btn--number ${currentPage === pageNum ? 'all-shipments__page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
                aria-label={`Page ${pageNum}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="all-shipments__page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            »
          </button>
          <button
            className="all-shipments__page-btn"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            »»
          </button>

          <span className="all-shipments__pagination-info">
            Page {currentPage} of {totalPages} ({filteredShipments.length} total)
          </span>
        </div>
      )}
    </div>
  );
}

export default AllShipments;