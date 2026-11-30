import { useState, useMemo, useCallback, useEffect } from 'react';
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
  Map,
  Navigation,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import './ActiveDeliveries.css';

const ACTIVE_STATUSES = ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'];

const STATUS_LABELS = {
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
};

const STATUS_COLORS = {
  assigned: '#3B82F6',
  picked_up: '#8B5CF6',
  in_transit: '#06B6D4',
  out_for_delivery: '#F97316',
};

const STATUS_ICONS = {
  assigned: <Package size={16} />,
  picked_up: <Truck size={16} />,
  in_transit: <MapPin size={16} />,
  out_for_delivery: <Navigation size={16} />,
};

const ITEMS_PER_PAGE = 15;

const MOCK_LOCATIONS = [
  { lat: 28.6139, lng: 77.2090, label: 'New Delhi' },
  { lat: 19.0760, lng: 72.8777, label: 'Mumbai' },
  { lat: 12.9716, lng: 77.5946, label: 'Bangalore' },
  { lat: 22.5726, lng: 88.3639, label: 'Kolkata' },
  { lat: 13.0827, lng: 80.2707, label: 'Chennai' },
];

function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || '#6B7280';
  const label = STATUS_LABELS[status] || status;
  const Icon = STATUS_ICONS[status];
  return (
    <span
      className="active-deliveries__status-badge"
      style={{ background: `${color}15`, color }}
    >
      <Icon />
      {label}
    </span>
  );
}

function LocationPulse({ status }) {
  const isMoving = ['in_transit', 'out_for_delivery'].includes(status);
  return (
    <div className={`active-deliveries__location-pulse ${isMoving ? 'active-deliveries__location-pulse--moving' : ''}`}>
      <div className="active-deliveries__pulse-ring" />
      <div className="active-deliveries__pulse-ring" />
      <div className="active-deliveries__pulse-ring" />
      <div className="active-deliveries__pulse-dot" />
    </div>
  );
}

function ShipmentRow({ shipment, onView, onTrack, isSelected, onSelect, partners }) {
  const partner = partners.find(p => p.id === shipment.partnerId);
  const timeInStatus = useMemo(() => {
    const updated = new Date(shipment.updatedAt);
    const now = new Date();
    const diffMins = Math.floor((now - updated) / (1000 * 60));
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  }, [shipment.updatedAt]);

  const mockLocation = useMemo(() => {
    const idx = shipment.id.charCodeAt(0) % MOCK_LOCATIONS.length;
    return MOCK_LOCATIONS[idx];
  }, [shipment.id]);

  return (
    <tr className={`active-deliveries__row ${isSelected ? 'active-deliveries__row--selected' : ''}`}>
      <td className="active-deliveries__cell active-deliveries__cell--checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => { e.stopPropagation(); onSelect(shipment.id); }}
          aria-label={`Select shipment ${shipment.trackingNumber}`}
        />
      </td>
      <td className="active-deliveries__cell">
        <div className="active-deliveries__tracking">
          <span className="active-deliveries__tracking-number">{shipment.trackingNumber}</span>
          <span className="active-deliveries__tracking-carrier">{shipment.carrier}</span>
        </div>
      </td>
      <td className="active-deliveries__cell">
        <div className="active-deliveries__order">
          <span className="active-deliveries__order-id">{shipment.orderId}</span>
          {shipment.farmerIds.length > 1 && (
            <span className="active-deliveries__multi-farmer" title={`${shipment.farmerIds.length} farmers`}>
              <Package size={12} />
              {shipment.farmerIds.length} farmers
            </span>
          )}
        </div>
      </td>
      <td className="active-deliveries__cell">
        <StatusBadge status={shipment.status} />
      </td>
      <td className="active-deliveries__cell">
        <div className="active-deliveries__partner">
          {partner ? (
            <div className="active-deliveries__partner-info">
              <div className="active-deliveries__partner-name">{partner.name}</div>
              <div className="active-deliveries__partner-vehicle">
                {partner.vehicleType} • {partner.vehicleNumber}
              </div>
            </div>
          ) : (
            <span className="active-deliveries__partner-unassigned">Unassigned</span>
          )}
        </div>
      </td>
      <td className="active-deliveries__cell">
        <div className="active-deliveries__location">
          <LocationPulse status={shipment.status} />
          <div className="active-deliveries__location-info">
            <span className="active-deliveries__location-label">{mockLocation.label}</span>
            <span className="active-deliveries__location-time">{timeInStatus} ago</span>
          </div>
        </div>
      </td>
      <td className="active-deliveries__cell">
        <div className="active-deliveries__eta">
          {shipment.estimatedDeliveryDate ? (
            <>
              <span className="active-deliveries__eta-date">
                {new Date(shipment.estimatedDeliveryDate).toLocaleDateString()}
              </span>
              <span className="active-deliveries__eta-label">Est. Delivery</span>
            </>
          ) : (
            <span className="active-deliveries__eta-label">No ETA</span>
          )}
        </div>
      </td>
      <td className="active-deliveries__cell active-deliveries__cell--actions">
        <div className="active-deliveries__action-buttons">
          <button
            className="active-deliveries__btn active-deliveries__btn--primary"
            onClick={(e) => { e.stopPropagation(); onTrack(shipment); }}
            title="Live Track"
          >
            <Map size={16} />
            <span>Track</span>
          </button>
          <button
            className="active-deliveries__btn active-deliveries__btn--secondary"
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

function ActiveDeliveries() {
  const { shipments, deliveryPartners } = useLogistics();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'updatedAt', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [liveUpdate, setLiveUpdate] = useState(Date.now());

  // Simulate live updates every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => setLiveUpdate(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const activeShipments = useMemo(() => {
    let result = shipments.filter(s => ACTIVE_STATUSES.includes(s.status));

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.trackingNumber.toLowerCase().includes(query) ||
        s.orderId.toLowerCase().includes(query) ||
        s.carrier?.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(s => s.status === statusFilter);
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (['createdAt', 'updatedAt', 'estimatedDeliveryDate'].includes(sortConfig.key)) {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [shipments, searchQuery, statusFilter, sortConfig, liveUpdate]);

  const totalPages = Math.ceil(activeShipments.length / ITEMS_PER_PAGE);
  const paginatedShipments = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return activeShipments.slice(start, start + ITEMS_PER_PAGE);
  }, [activeShipments, currentPage]);

  const handleView = useCallback((shipment) => {
    navigate(`/admin/logistics/shipments/${shipment.id}`);
  }, [navigate]);

  const handleTrack = useCallback((shipment) => {
    navigate(`/tracking/${shipment.trackingNumber}`);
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

  const statusCounts = useMemo(() => {
    const counts = { all: activeShipments.length };
    ACTIVE_STATUSES.forEach(status => {
      counts[status] = activeShipments.filter(s => s.status === status).length;
    });
    return counts;
  }, [activeShipments]);

  const overdueCount = activeShipments.filter(s => {
    if (!s.estimatedDeliveryDate) return false;
    return new Date(s.estimatedDeliveryDate) < new Date();
  }).length;

  return (
    <div className="active-deliveries" role="main">
      <div className="active-deliveries__header">
        <div className="active-deliveries__header-left">
          <h1 className="active-deliveries__title">Active Deliveries</h1>
          <p className="active-deliveries__subtitle">
            Real-time tracking of shipments in transit
            {overdueCount > 0 && (
              <span className="active-deliveries__urgent-badge">
                <AlertCircle size={14} /> {overdueCount} overdue
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="active-deliveries__status-pills" role="tablist" aria-label="Filter by status">
        {['all', ...ACTIVE_STATUSES].map(status => (
          <button
            key={status}
            role="tab"
            aria-selected={statusFilter === status}
            className={`active-deliveries__status-pill ${statusFilter === status ? 'active-deliveries__status-pill--active' : ''}`}
            onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
            style={status !== 'all' ? { borderLeftColor: STATUS_COLORS[status] } : {}}
          >
            {status === 'all' ? (
              <>
                <Package size={14} />
                <span>All</span>
              </>
            ) : (
              <>
                {STATUS_ICONS[status]}
                <span>{STATUS_LABELS[status]}</span>
              </>
            )}
            <span className="active-deliveries__pill-count">{statusCounts[status]}</span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="active-deliveries__toolbar">
        <div className="active-deliveries__search">
          <Search className="active-deliveries__search-icon" size={18} />
          <input
            type="search"
            className="active-deliveries__search-input"
            placeholder="Search by tracking number, order ID, carrier..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            aria-label="Search active deliveries"
          />
        </div>

        <div className="active-deliveries__filters">
          <button
            className={`active-deliveries__filter-btn ${showFilters ? 'active-deliveries__filter-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            <span>Sort</span>
          </button>

          {showFilters && (
            <div className="active-deliveries__filter-panel">
              <div className="active-deliveries__filter-group">
                <label className="active-deliveries__filter-label">Sort By</label>
                <select
                  className="active-deliveries__filter-select"
                  value={sortConfig.key}
                  onChange={(e) => { setSortConfig(prev => ({ ...prev, key: e.target.value })); setCurrentPage(1); }}
                >
                  <option value="updatedAt">Last Update (Newest First)</option>
                  <option value="createdAt">Date Created</option>
                  <option value="estimatedDeliveryDate">Est. Delivery Date</option>
                  <option value="partnerId">Partner</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="active-deliveries__table-container">
        <table className="active-deliveries__table" role="grid">
          <thead>
            <tr className="active-deliveries__thead-row">
              <th className="active-deliveries__th active-deliveries__th--checkbox" scope="col">
                <input
                  type="checkbox"
                  checked={selectedIds.size === paginatedShipments.length && paginatedShipments.length > 0}
                  indeterminate={selectedIds.size > 0 && selectedIds.size < paginatedShipments.length}
                  onChange={handleSelectAll}
                  aria-label="Select all shipments"
                />
              </th>
              <th className="active-deliveries__th" scope="col">
                <button className="active-deliveries__sort-btn" onClick={() => handleSort('trackingNumber')}>
                  Tracking Number
                  {sortConfig.key === 'trackingNumber' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="active-deliveries__th" scope="col">
                <button className="active-deliveries__sort-btn" onClick={() => handleSort('orderId')}>
                  Order ID
                  {sortConfig.key === 'orderId' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="active-deliveries__th" scope="col">Status</th>
              <th className="active-deliveries__th" scope="col">
                <button className="active-deliveries__sort-btn" onClick={() => handleSort('partnerId')}>
                  Partner
                  {sortConfig.key === 'partnerId' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="active-deliveries__th" scope="col">Live Location</th>
              <th className="active-deliveries__th" scope="col">
                <button className="active-deliveries__sort-btn" onClick={() => handleSort('estimatedDeliveryDate')}>
                  ETA
                  {sortConfig.key === 'estimatedDeliveryDate' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="active-deliveries__th active-deliveries__th--actions" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="active-deliveries__tbody">
            {paginatedShipments.length === 0 ? (
              <tr>
                <td colSpan={8} className="active-deliveries__empty">
                  <Truck size={48} />
                  <p>No active deliveries</p>
                  <span>All shipments are either pending or completed</span>
                </td>
              </tr>
            ) : (
              paginatedShipments.map(shipment => (
                <ShipmentRow
                  key={shipment.id}
                  shipment={shipment}
                  onView={handleView}
                  onTrack={handleTrack}
                  isSelected={selectedIds.has(shipment.id)}
                  onSelect={handleSelect}
                  partners={deliveryPartners}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="active-deliveries__pagination" role="navigation" aria-label="Pagination">
          <button
            className="active-deliveries__page-btn"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            ««
          </button>
          <button
            className="active-deliveries__page-btn"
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
                className={`active-deliveries__page-btn active-deliveries__page-btn--number ${currentPage === pageNum ? 'active-deliveries__page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
                aria-label={`Page ${pageNum}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="active-deliveries__page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            »
          </button>
          <button
            className="active-deliveries__page-btn"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            »»
          </button>

          <span className="active-deliveries__pagination-info">
            Page {currentPage} of {totalPages} ({activeShipments.length} total)
          </span>
        </div>
      )}
    </div>
  );
}

export default ActiveDeliveries;