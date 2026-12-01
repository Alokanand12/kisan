import { useState, useMemo, useCallback, useEffect } from 'react';
import { useLogistics } from '../../../context/LogisticsContext';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Truck,
  Eye,
  Edit,
  Trash2,
  Plus,
  Star,
  MapPin,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  UserPlus,
  Map,
  RotateCcw,
  DollarSign,
} from 'lucide-react';
import './DeliveryPartners.css';

const VEHICLE_TYPES = ['bicycle', 'motorcycle', 'van', 'truck', 'electric_van'];
const PARTNER_STATUSES = ['active', 'inactive', 'on_delivery', 'on_break'];

const ITEMS_PER_PAGE = 10;

function StarRating({ rating, size = 16, interactive = false, onChange, value = 0 }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="delivery-partners__stars" role={interactive ? 'radiogroup' : 'img'} aria-label={`Rating: ${rating} out of 5 stars`}>
      {stars.map(star => (
        <button
          key={star}
          type="button"
          onClick={() => interactive && onChange(star)}
          onMouseEnter={() => interactive && onChange(star)}
          disabled={!interactive}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: interactive ? 'pointer' : 'default',
            color: star <= (interactive ? value : rating) ? '#FBBF24' : 'var(--color-border)',
            fontSize: size,
            lineHeight: 1,
          }}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          <Star size={size} />
        </button>
      ))}
    </div>
  );
}

function StatusBadge({ status }) {
  const labels = {
    active: 'Active',
    inactive: 'Inactive',
    on_delivery: 'On Delivery',
    on_break: 'On Break',
  };
  return (
    <span className={`delivery-partners__status-badge delivery-partners__status-badge--${status}`}>
      <CheckCircle size={10} />
      {labels[status] || status}
    </span>
  );
}

function PartnerRow({ partner, onView, onEdit, onDelete, onAssign, isSelected, onSelect }) {
  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <tr className={`delivery-partners__row ${isSelected ? 'delivery-partners__row--selected' : ''}`}>
      <td className="delivery-partners__cell delivery-partners__cell--checkbox">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => { e.stopPropagation(); onSelect(partner.id); }}
          aria-label={`Select partner ${partner.name}`}
        />
      </td>
      <td className="delivery-partners__cell">
        <div className="delivery-partners__partner">
          <div className="delivery-partners__avatar">
            {partner.avatar ? (
              <img src={partner.avatar} alt={partner.name} />
            ) : (
              getInitials(partner.name)
            )}
          </div>
          <div className="delivery-partners__info">
            <span className="delivery-partners__name">{partner.name}</span>
            <div className="delivery-partners__meta">
              <span>{partner.phone}</span>
              <span>•</span>
              <span>{partner.email}</span>
            </div>
          </div>
        </div>
      </td>
      <td className="delivery-partners__cell">
        <div className="delivery-partners__vehicle">
          <span className="delivery-partners__vehicle-type">
            <Truck size={14} /> {partner.vehicleType.replace('_', ' ').toUpperCase()}
          </span>
          <span className="delivery-partners__vehicle-number">{partner.vehicleNumber}</span>
        </div>
      </td>
      <td className="delivery-partners__cell">
        <div className="delivery-partners__rating">
          <StarRating rating={partner.rating} size={14} />
          <span className="delivery-partners__rating-value">{partner.rating.toFixed(1)}</span>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
            ({partner.totalDeliveries} deliveries)
          </span>
        </div>
      </td>
      <td className="delivery-partners__cell">
        <StatusBadge status={partner.status} />
      </td>
      <td className="delivery-partners__cell">
        <div className="delivery-partners__stats-cell">
          <div className="delivery-partners__stat-item">
            <Package size={12} />
            <span className="delivery-partners__stat-value">{partner.currentLoad || 0}</span>
            <span>/ {partner.capacity}</span>
          </div>
          <div className="delivery-partners__stat-item">
            <MapPin size={12} />
            <span className="delivery-partners__stat-value">{partner.coverageAreas?.length || 0}</span>
            <span> areas</span>
          </div>
          <div className="delivery-partners__stat-item">
            <DollarSign size={12} />
            <span className="delivery-partners__stat-value">₹{(partner.totalEarnings || 0).toLocaleString()}</span>
            <span> earnings</span>
          </div>
        </div>
      </td>
      <td className="delivery-partners__cell">
        <div className="delivery-partners__coverage">
          {partner.coverageAreas?.slice(0, 3).map(area => (
            <span key={area} className="delivery-partners__coverage-tag">{area}</span>
          ))}
          {partner.coverageAreas && partner.coverageAreas.length > 3 && (
            <span className="delivery-partners__coverage-more">+{partner.coverageAreas.length - 3} more</span>
          )}
        </div>
      </td>
      <td className="delivery-partners__cell delivery-partners__cell--actions">
        <div className="delivery-partners__action-buttons">
          <button
            className="delivery-partners__btn delivery-partners__btn--secondary"
            onClick={(e) => { e.stopPropagation(); onView(partner); }}
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            className="delivery-partners__btn delivery-partners__btn--secondary"
            onClick={(e) => { e.stopPropagation(); onEdit(partner); }}
            title="Edit Partner"
          >
            <Edit size={16} />
          </button>
          <button
            className="delivery-partners__btn delivery-partners__btn--danger"
            onClick={(e) => { e.stopPropagation(); onDelete(partner); }}
            title="Delete Partner"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function PartnerForm({ partner, onSubmit, onCancel, isEditing, loading }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    vehicleType: 'motorcycle',
    vehicleNumber: '',
    capacity: 10,
    coverageAreas: [],
    newCoverageArea: '',
  });

  useEffect(() => {
    if (partner) {
      setFormData({
        name: partner.name || '',
        phone: partner.phone || '',
        email: partner.email || '',
        vehicleType: partner.vehicleType || 'motorcycle',
        vehicleNumber: partner.vehicleNumber || '',
        capacity: partner.capacity || 10,
        coverageAreas: partner.coverageAreas || [],
        newCoverageArea: '',
      });
    }
  }, [partner, isEditing]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addCoverageArea = () => {
    const area = formData.newCoverageArea.trim();
    if (area && !formData.coverageAreas.includes(area)) {
      setFormData(prev => ({
        ...prev,
        coverageAreas: [...prev.coverageAreas, area],
        newCoverageArea: '',
      }));
    }
  };

  const removeCoverageArea = (area) => {
    setFormData(prev => ({
      ...prev,
      coverageAreas: prev.coverageAreas.filter(a => a !== area),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.vehicleNumber) {
      alert('Please fill in all required fields');
      return;
    }
    onSubmit({
      ...formData,
      rating: partner?.rating || 4.5,
      totalDeliveries: partner?.totalDeliveries || 0,
      totalEarnings: partner?.totalEarnings || 0,
      currentLoad: partner?.currentLoad || 0,
      status: partner?.status || 'active',
      avatar: partner?.avatar || null,
      isActive: true,
      createdAt: partner?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="delivery-partners__form-row">
        <div className="delivery-partners__form-group">
          <label className="delivery-partners__form-label">Full Name *</label>
          <input
            type="text"
            className="delivery-partners__form-input"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Enter partner name"
            required
          />
        </div>
        <div className="delivery-partners__form-group">
          <label className="delivery-partners__form-label">Phone *</label>
          <input
            type="tel"
            className="delivery-partners__form-input"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+91 98765 43210"
            required
          />
        </div>
      </div>

      <div className="delivery-partners__form-row">
        <div className="delivery-partners__form-group">
          <label className="delivery-partners__form-label">Email</label>
          <input
            type="email"
            className="delivery-partners__form-input"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="partner@example.com"
          />
        </div>
        <div className="delivery-partners__form-group">
          <label className="delivery-partners__form-label">Vehicle Type *</label>
          <select
            className="delivery-partners__form-select"
            value={formData.vehicleType}
            onChange={(e) => handleChange('vehicleType', e.target.value)}
            required
          >
            {VEHICLE_TYPES.map(type => (
              <option key={type} value={type}>{type.replace('_', ' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="delivery-partners__form-row">
        <div className="delivery-partners__form-group">
          <label className="delivery-partners__form-label">Vehicle Number *</label>
          <input
            type="text"
            className="delivery-partners__form-input"
            value={formData.vehicleNumber}
            onChange={(e) => handleChange('vehicleNumber', e.target.value)}
            placeholder="MH 12 AB 1234"
            required
          />
        </div>
        <div className="delivery-partners__form-group">
          <label className="delivery-partners__form-label">Capacity (orders) *</label>
          <input
            type="number"
            className="delivery-partners__form-input"
            value={formData.capacity}
            onChange={(e) => handleChange('capacity', parseInt(e.target.value) || 0)}
            min="1"
            max="100"
            required
          />
        </div>
      </div>

      <div className="delivery-partners__form-group">
        <label className="delivery-partners__form-label">Coverage Areas</label>
        <div className="delivery-partners__coverage-input">
          {formData.coverageAreas.map(area => (
            <span key={area} className="delivery-partners__coverage-tag-input">
              {area}
              <button type="button" onClick={() => removeCoverageArea(area)}>
                <XCircle size={12} />
              </button>
            </span>
          ))}
        </div>
        <div className="delivery-partners__add-coverage">
          <input
            type="text"
            className="delivery-partners__form-input"
            value={formData.newCoverageArea}
            onChange={(e) => handleChange('newCoverageArea', e.target.value)}
            placeholder="Add coverage area (city, district)"
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCoverageArea())}
          />
          <button type="button" onClick={addCoverageArea}>Add</button>
        </div>
        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
          Press Enter or click Add to include areas like "Mumbai", "Delhi", "Bangalore"
        </p>
      </div>

      <div className="delivery-partners__modal-footer">
        <button
          type="button"
          className="delivery-partners__btn delivery-partners__btn--secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="delivery-partners__btn delivery-partners__btn--primary"
          disabled={loading}
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {isEditing ? 'Update Partner' : 'Create Partner'}
        </button>
      </div>
    </form>
  );
}

function ViewPartnerModal({ partner, onClose }) {
  if (!partner) return null;

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="delivery-partners__modal-overlay" onClick={onClose}>
      <div className="delivery-partners__modal" onClick={e => e.stopPropagation()}>
        <div className="delivery-partners__modal-header">
          <h2 className="delivery-partners__modal-title">Partner Details</h2>
          <button className="delivery-partners__modal-close" onClick={onClose}>
            <XCircle size={20} />
          </button>
        </div>
        <div className="delivery-partners__modal-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-6)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--color-border)' }}>
            <div className="delivery-partners__avatar" style={{ width: 64, height: 64, fontSize: 'var(--font-size-xl)' }}>
              {partner.avatar ? <img src={partner.avatar} alt={partner.name} /> : getInitials(partner.name)}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-xl)', fontWeight: 600 }}>{partner.name}</h3>
              <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-muted)' }}>{partner.phone} • {partner.email}</p>
              <StatusBadge status={partner.status} />
            </div>
          </div>

          <div className="delivery-partners__modal-grid">
            <div className="delivery-partners__modal-section">
              <label className="delivery-partners__modal-label">Vehicle</label>
              <div className="delivery-partners__modal-value">
                <Truck size={16} /> {partner.vehicleType.replace('_', ' ').toUpperCase()} - {partner.vehicleNumber}
              </div>
            </div>
            <div className="delivery-partners__modal-section">
              <label className="delivery-partners__modal-label">Capacity</label>
              <div className="delivery-partners__modal-value">{partner.capacity} orders</div>
            </div>
            <div className="delivery-partners__modal-section">
              <label className="delivery-partners__modal-label">Current Load</label>
              <div className="delivery-partners__modal-value">{partner.currentLoad || 0} / {partner.capacity}</div>
            </div>
            <div className="delivery-partners__modal-section">
              <label className="delivery-partners__modal-label">Rating</label>
              <div className="delivery-partners__modal-value">
                <StarRating rating={partner.rating} size={18} />
                {partner.rating.toFixed(1)} ({partner.totalDeliveries} deliveries)
              </div>
            </div>
            <div className="delivery-partners__modal-section">
              <label className="delivery-partners__modal-label">Total Earnings</label>
              <div className="delivery-partners__modal-value">₹{(partner.totalEarnings || 0).toLocaleString()}</div>
            </div>
            <div className="delivery-partners__modal-section">
              <label className="delivery-partners__modal-label">Joined</label>
              <div className="delivery-partners__modal-value">
                {partner.createdAt ? new Date(partner.createdAt).toLocaleDateString() : '-'}
              </div>
            </div>
            <div className="delivery-partners__modal-section" style={{ gridColumn: '1 / -1' }}>
              <label className="delivery-partners__modal-label">Coverage Areas</label>
              <div className="delivery-partners__modal-value">
                <div className="delivery-partners__coverage">
                  {partner.coverageAreas?.map(area => (
                    <span key={area} className="delivery-partners__coverage-tag">{area}</span>
                  ))}
                  {(!partner.coverageAreas || partner.coverageAreas.length === 0) && (
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>No coverage areas set</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="delivery-partners__modal-footer">
          <button className="delivery-partners__btn delivery-partners__btn--primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function AssignmentModal({ partner, pendingShipments, onAssign, onClose }) {
  const [activeTab, setActiveTab] = useState('available');
  const [selectedShipment, setSelectedShipment] = useState(null);

  const availableShipments = pendingShipments.filter(s =>
    partner.coverageAreas?.some(area =>
      s.deliveryAddress?.city?.toLowerCase().includes(area.toLowerCase()) ||
      s.pickupAddress?.city?.toLowerCase().includes(area.toLowerCase())
    )
  );

  const assignedShipments = pendingShipments.filter(s => s.assignedPartnerId === partner.id);

  const handleAssignShipment = (shipment) => {
    setSelectedShipment(shipment);
  };

  const confirmAssign = () => {
    if (selectedShipment) {
      onAssign(partner.id, selectedShipment.id);
      setSelectedShipment(null);
    }
  };

  return (
    <div className="delivery-partners__modal-overlay" onClick={onClose}>
      <div className="delivery-partners__modal delivery-partners__assignment-modal" onClick={e => e.stopPropagation()}>
        <div className="delivery-partners__modal-header">
          <h2 className="delivery-partners__modal-title">Assign Shipment to {partner.name}</h2>
          <button className="delivery-partners__modal-close" onClick={onClose}>
            <XCircle size={20} />
          </button>
        </div>
        <div className="delivery-partners__modal-body">
          <div className="delivery-partners__assignment-tabs">
            <button
              className={`delivery-partners__assignment-tab ${activeTab === 'available' ? 'delivery-partners__assignment-tab--active' : ''}`}
              onClick={() => setActiveTab('available')}
            >
              Available ({availableShipments.length})
            </button>
            <button
              className={`delivery-partners__assignment-tab ${activeTab === 'assigned' ? 'delivery-partners__assignment-tab--active' : ''}`}
              onClick={() => setActiveTab('assigned')}
            >
              Assigned ({assignedShipments.length})
            </button>
          </div>

          <div className="delivery-partners__assignment-content">
            {activeTab === 'available' ? (
              availableShipments.length === 0 ? (
                <div className="delivery-partners__no-shipments">
                  <Package size={48} />
                  <p>No available shipments in coverage areas</p>
                  <span style={{ fontSize: 'var(--font-size-sm)' }}>
                    This partner covers: {partner.coverageAreas?.join(', ') || 'No areas set'}
                  </span>
                </div>
              ) : (
                availableShipments.map(shipment => (
                  <div key={shipment.id} className="delivery-partners__shipment-card">
                    <div className="delivery-partners__shipment-header">
                      <span className="delivery-partners__shipment-id">{shipment.trackingNumber}</span>
                      <span className="delivery-partners__shipment-status" style={{
                        background: 'var(--color-warning-light)',
                        color: 'var(--color-warning)'
                      }}>
                        Pending Assignment
                      </span>
                    </div>
                    <div className="delivery-partners__shipment-details">
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Order ID</span>
                        <span className="delivery-partners__detail-value">{shipment.orderId}</span>
                      </div>
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Pickup</span>
                        <span className="delivery-partners__detail-value">
                          {shipment.pickupAddress?.city}, {shipment.pickupAddress?.state}
                        </span>
                      </div>
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Delivery</span>
                        <span className="delivery-partners__detail-value">
                          {shipment.deliveryAddress?.city}, {shipment.deliveryAddress?.state}
                        </span>
                      </div>
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Amount</span>
                        <span className="delivery-partners__detail-value">₹{(shipment.deliveryCharge || 0).toLocaleString()}</span>
                      </div>
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Waiting</span>
                        <span className="delivery-partners__detail-value">
                          {Math.floor((Date.now() - new Date(shipment.createdAt).getTime()) / (1000 * 60 * 60))}h
                        </span>
                      </div>
                    </div>
                    <button
                      className="delivery-partners__assign-btn"
                      onClick={() => handleAssignShipment(shipment)}
                      disabled={selectedShipment?.id === shipment.id}
                    >
                      {selectedShipment?.id === shipment.id ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Selected - Click Confirm
                        </>
                      ) : (
                        <>
                          <UserPlus size={16} />
                          Assign to {partner.name}
                        </>
                      )}
                    </button>
                  </div>
                ))
              )
            ) : (
              assignedShipments.length === 0 ? (
                <div className="delivery-partners__no-shipments">
                  <Package size={48} />
                  <p>No shipments currently assigned</p>
                </div>
              ) : (
                assignedShipments.map(shipment => (
                  <div key={shipment.id} className="delivery-partners__shipment-card">
                    <div className="delivery-partners__shipment-header">
                      <span className="delivery-partners__shipment-id">{shipment.trackingNumber}</span>
                      <span className="delivery-partners__shipment-status" style={{
                        background: 'var(--color-primary-light)',
                        color: 'var(--color-primary)'
                      }}>
                        Assigned
                      </span>
                    </div>
                    <div className="delivery-partners__shipment-details">
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Order ID</span>
                        <span className="delivery-partners__detail-value">{shipment.orderId}</span>
                      </div>
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Pickup</span>
                        <span className="delivery-partners__detail-value">
                          {shipment.pickupAddress?.city}, {shipment.pickupAddress?.state}
                        </span>
                      </div>
                      <div className="delivery-partners__detail-item">
                        <span className="delivery-partners__detail-label">Delivery</span>
                        <span className="delivery-partners__detail-value">
                          {shipment.deliveryAddress?.city}, {shipment.deliveryAddress?.state}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}
          </div>

          {selectedShipment && (
            <div style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              padding: 'var(--space-4) var(--space-6)',
              background: 'var(--color-surface)',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              zIndex: 10,
            }}>
              <div>
                <strong>Confirm assignment:</strong> {selectedShipment.trackingNumber} → {partner.name}
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button
                  className="delivery-partners__btn delivery-partners__btn--secondary"
                  onClick={() => setSelectedShipment(null)}
                >
                  Cancel
                </button>
                <button
                  className="delivery-partners__btn delivery-partners__btn--primary"
                  onClick={confirmAssign}
                >
                  <CheckCircle size={16} />
                  Confirm Assign
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DeliveryPartners() {
  const { deliveryPartners, addDeliveryPartner, updateDeliveryPartner, deleteDeliveryPartner, assignPartner, shipments } = useLogistics();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredPartners = useMemo(() => {
    let result = [...deliveryPartners];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.phone.includes(query) ||
        p.email?.toLowerCase().includes(query) ||
        p.vehicleNumber.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(p => p.status === statusFilter);
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [deliveryPartners, searchQuery, statusFilter, sortConfig]);

  const totalPages = Math.ceil(filteredPartners.length / ITEMS_PER_PAGE);
  const paginatedPartners = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPartners.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPartners, currentPage]);

  const pendingShipments = useMemo(() =>
    shipments.filter((shipment) => ['order_placed', 'order_confirmed'].includes(shipment.status)),
  [shipments]);

  const handleView = useCallback((partner) => {
    setViewModal(partner);
  }, []);

  const handleEdit = useCallback((partner) => {
    setEditModal(partner);
  }, []);

  const handleDelete = useCallback((partner) => {
    setDeleteConfirm(partner);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (deleteConfirm) {
      setLoading(true);
      const deleted = await deleteDeliveryPartner(deleteConfirm.id);
      if (deleted) {
        setDeleteConfirm(null);
        setActionMessage('');
      } else {
        setActionMessage('This partner has an active shipment. Complete or reassign it before deleting the partner.');
      }
      setLoading(false);
    }
  }, [deleteConfirm, deleteDeliveryPartner]);

  const handleAssign = useCallback((partner) => {
    setAssignModal(partner);
  }, []);

  const handleAddPartner = useCallback(async (data) => {
    setLoading(true);
    await addDeliveryPartner(data);
    setEditModal(null);
    setLoading(false);
  }, [addDeliveryPartner]);

  const handleUpdatePartner = useCallback(async (data) => {
    setLoading(true);
    await updateDeliveryPartner(editModal.id, data);
    setEditModal(null);
    setLoading(false);
  }, [editModal, updateDeliveryPartner]);

  const handleFormSubmit = useCallback((data) => {
    if (editModal) {
      handleUpdatePartner(data);
    } else {
      handleAddPartner(data);
    }
  }, [editModal, handleAddPartner, handleUpdatePartner]);

  const handleAssignConfirm = useCallback(async (partnerId, shipmentId) => {
    setLoading(true);
    const assigned = await assignPartner(shipmentId, partnerId);
    if (assigned) {
      setAssignModal(null);
      setActionMessage('');
    } else {
      setActionMessage('Assignment failed. Confirm the shipment is awaiting dispatch and the partner is available.');
    }
    setLoading(false);
  }, [assignPartner]);

  const handleSelect = useCallback((id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === paginatedPartners.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedPartners.map(p => p.id)));
    }
  }, [selectedIds.size, paginatedPartners]);

  const stats = useMemo(() => {
    const total = deliveryPartners.length;
    const active = deliveryPartners.filter(p => p.status === 'active').length;
    const onDelivery = deliveryPartners.filter(p => p.status === 'on_delivery').length;
    const totalEarnings = deliveryPartners.reduce((sum, p) => sum + (p.totalEarnings || 0), 0);
    const avgRating = deliveryPartners.length > 0
      ? (deliveryPartners.reduce((sum, p) => sum + (p.rating || 0), 0) / deliveryPartners.length).toFixed(1)
      : 0;
    return { total, active, onDelivery, totalEarnings, avgRating };
  }, [deliveryPartners]);

  return (
    <div className="delivery-partners" role="main">
      <div className="delivery-partners__header">
        <div className="delivery-partners__header-left">
          <h1 className="delivery-partners__title">Delivery Partners</h1>
          <p className="delivery-partners__subtitle">Manage demo delivery partners and assignments</p>
        </div>
        <button
          className="delivery-partners__btn delivery-partners__btn--primary"
          onClick={() => setEditModal({})}
        >
          <Plus size={16} />
          <span>Add Partner</span>
        </button>
      </div>

      {actionMessage && <p className="delivery-partners__action-message" role="status">{actionMessage}</p>}

      {/* Summary Stats */}
      <div className="delivery-partners__stats">
        <div className="delivery-partners__stat">
          <span className="delivery-partners__stat-value">{stats.total}</span>
          <span className="delivery-partners__stat-label">Total Partners</span>
        </div>
        <div className="delivery-partners__stat">
          <span className="delivery-partners__stat-value">{stats.active}</span>
          <span className="delivery-partners__stat-label">Active</span>
        </div>
        <div className="delivery-partners__stat">
          <span className="delivery-partners__stat-value">{stats.onDelivery}</span>
          <span className="delivery-partners__stat-label">On Delivery</span>
        </div>
        <div className="delivery-partners__stat">
          <span className="delivery-partners__stat-value">{stats.avgRating}</span>
          <span className="delivery-partners__stat-label">Avg Rating</span>
        </div>
        <div className="delivery-partners__stat">
          <span className="delivery-partners__stat-value">₹{stats.totalEarnings.toLocaleString()}</span>
          <span className="delivery-partners__stat-label">Total Earnings</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="delivery-partners__toolbar">
        <div className="delivery-partners__search">
          <Search className="delivery-partners__search-icon" size={18} />
          <input
            type="search"
            className="delivery-partners__search-input"
            placeholder="Search by name, phone, vehicle number..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            aria-label="Search delivery partners"
          />
        </div>

        <div className="delivery-partners__filters">
          <button
            className={`delivery-partners__filter-btn ${showFilters ? 'delivery-partners__filter-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="delivery-partners__filter-panel">
              <div className="delivery-partners__filter-group">
                <label className="delivery-partners__filter-label">Status</label>
                <select
                  className="delivery-partners__filter-select"
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="all">All Statuses</option>
                  {PARTNER_STATUSES.map(status => (
                    <option key={status} value={status}>
                      status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')
                    </option>
                  ))}
                </select>
              </div>
              <div className="delivery-partners__filter-group">
                <label className="delivery-partners__filter-label">Sort By</label>
                <select
                  className="delivery-partners__filter-select"
                  value={sortConfig.key}
                  onChange={(e) => { setSortConfig(prev => ({ ...prev, key: e.target.value })); setCurrentPage(1); }}
                >
                  <option value="name">Name (A-Z)</option>
                  <option value="rating">Rating (High to Low)</option>
                  <option value="totalDeliveries">Total Deliveries</option>
                  <option value="totalEarnings">Earnings (High to Low)</option>
                  <option value="createdAt">Date Joined</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="delivery-partners__table-container">
        <table className="delivery-partners__table" role="grid">
          <thead>
            <tr className="delivery-partners__thead-row">
              <th className="delivery-partners__th delivery-partners__th--checkbox" scope="col">
                <input
                  type="checkbox"
                  checked={selectedIds.size === paginatedPartners.length && paginatedPartners.length > 0}
                  ref={(element) => {
                    if (element) element.indeterminate = selectedIds.size > 0 && selectedIds.size < paginatedPartners.length;
                  }}
                  onChange={handleSelectAll}
                  aria-label="Select all partners"
                />
              </th>
              <th className="delivery-partners__th" scope="col">
                <button className="delivery-partners__sort-btn" onClick={() => handleSort('name')}>
                  Partner
                  {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="delivery-partners__th" scope="col">
                <button className="delivery-partners__sort-btn" onClick={() => handleSort('vehicleType')}>
                  Vehicle
                  {sortConfig.key === 'vehicleType' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="delivery-partners__th" scope="col">
                <button className="delivery-partners__sort-btn" onClick={() => handleSort('rating')}>
                  Rating
                  {sortConfig.key === 'rating' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>
              </th>
              <th className="delivery-partners__th" scope="col">Status</th>
              <th className="delivery-partners__th" scope="col">Stats</th>
              <th className="delivery-partners__th" scope="col">Coverage</th>
              <th className="delivery-partners__th delivery-partners__th--actions" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="delivery-partners__tbody">
            {paginatedPartners.length === 0 ? (
              <tr>
                <td colSpan={8} className="delivery-partners__empty">
                  <Truck size={48} />
                  <p>No delivery partners</p>
                  <span>Add your first delivery partner to get started</span>
                </td>
              </tr>
            ) : (
              paginatedPartners.map(partner => (
                <PartnerRow
                  key={partner.id}
                  partner={partner}
                  onView={handleView}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onAssign={handleAssign}
                  isSelected={selectedIds.has(partner.id)}
                  onSelect={handleSelect}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="delivery-partners__pagination" role="navigation" aria-label="Pagination">
          <button
            className="delivery-partners__page-btn"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            ««
          </button>
          <button
            className="delivery-partners__page-btn"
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
                className={`delivery-partners__page-btn delivery-partners__page-btn--number ${currentPage === pageNum ? 'delivery-partners__page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
                aria-label={`Page ${pageNum}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            className="delivery-partners__page-btn"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            »
          </button>
          <button
            className="delivery-partners__page-btn"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            »»
          </button>

          <span className="delivery-partners__pagination-info">
            Page {currentPage} of {totalPages} ({filteredPartners.length} total)
          </span>
        </div>
      )}

      {/* Modals */}
      <ViewPartnerModal partner={viewModal} onClose={() => setViewModal(null)} />

      <div className="delivery-partners__modal-overlay" onClick={() => setEditModal(null)}>
        <div className="delivery-partners__modal" onClick={e => e.stopPropagation()}>
          <div className="delivery-partners__modal-header">
            <h2 className="delivery-partners__modal-title">{editModal?.id ? 'Edit Partner' : 'Add New Partner'}</h2>
            <button className="delivery-partners__modal-close" onClick={() => setEditModal(null)}>
              <XCircle size={20} />
            </button>
          </div>
          <div className="delivery-partners__modal-body">
            <PartnerForm
              partner={editModal?.id ? editModal : null}
              onSubmit={handleFormSubmit}
              onCancel={() => setEditModal(null)}
              isEditing={!!editModal?.id}
              loading={loading}
            />
          </div>
        </div>
      </div>

      {deleteConfirm && (
        <div className="delivery-partners__modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="delivery-partners__modal" onClick={e => e.stopPropagation()}>
            <div className="delivery-partners__modal-header">
              <h2 className="delivery-partners__modal-title">Delete Partner</h2>
            </div>
            <div className="delivery-partners__modal-body">
              <p>Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?</p>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-2)' }}>
                This action cannot be undone. Any assigned shipments will be unassigned.
              </p>
            </div>
            <div className="delivery-partners__modal-footer">
              <button className="delivery-partners__btn delivery-partners__btn--secondary" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </button>
              <button className="delivery-partners__btn delivery-partners__btn--danger" onClick={confirmDelete} disabled={loading}>
                {loading && <Loader2 size={16} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {assignModal && (
        <AssignmentModal
          partner={assignModal}
          pendingShipments={pendingShipments}
          onAssign={handleAssignConfirm}
          onClose={() => setAssignModal(null)}
        />
      )}
    </div>
  );
}

export default DeliveryPartners;