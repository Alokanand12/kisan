import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Shield,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Activity,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  Truck,
  Star,
  Award,
  FileText,
  AlertTriangle,
  X,
  Save,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired, validateEmail, validateMobile, validatePincode } from '../../../utils/validation';
import { ErrorMessage } from '../../common/ErrorMessage';
import './AdminFarmers.css';

function AdminFarmers() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    verificationStatus: '',
    status: '',
    category: '',
    dateRange: { start: '', end: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
const [editingFarmer, setEditingFarmer] = useState(null);
const [showAddModal, setShowAddModal] = useState(false);
const [editForm, setEditForm] = useState({
  name: '',
  owner: '',
  email: '',
  phone: '',
  address: '',
  category: 'Vegetables',
  subCategory: '',
  pincode: '',
  verificationStatus: 'pending',
  status: 'pending',
});
const [formErrors, setFormErrors] = useState({});

const validateForm = () => {
  const newErrors = {};

  if (!validateRequired(editForm.name)) {
    newErrors.name = 'Farm name is required';
  }

  if (!validateRequired(editForm.owner)) {
    newErrors.owner = 'Owner name is required';
  }

  if (!validateRequired(editForm.email)) {
    newErrors.email = 'Email is required';
  } else if (!validateEmail(editForm.email)) {
    newErrors.email = 'Invalid email format';
  }

  if (!validateRequired(editForm.phone)) {
    newErrors.phone = 'Phone is required';
  } else if (!validateMobile(editForm.phone.replace(/\D/g, ''))) {
    newErrors.phone = 'Invalid phone number (10 digits required)';
  }

  if (!validateRequired(editForm.address)) {
    newErrors.address = 'Address is required';
  }

  if (!validateRequired(editForm.category)) {
    newErrors.category = 'Category is required';
  }

  if (editForm.pincode && !validatePincode(editForm.pincode)) {
    newErrors.pincode = 'Invalid pincode (6 digits required)';
  }

  if (!validateRequired(editForm.verificationStatus)) {
    newErrors.verificationStatus = 'Verification status is required';
  }

  if (!validateRequired(editForm.status)) {
    newErrors.status = 'Status is required';
  }

  setFormErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const resetForm = () => {
  setEditForm({
    name: '',
    owner: '',
    email: '',
    phone: '',
    address: '',
    category: 'Vegetables',
    subCategory: '',
    pincode: '',
    verificationStatus: 'pending',
    status: 'pending',
  });
  setFormErrors({});
};

  // Mock farmer data with verification workflow
  const allFarmers = useMemo(() => [
    {
      id: 1,
      name: 'Green Fields Farm',
      owner: 'Rajesh Kumar',
      email: 'info@greenfieldsfarm.com',
      phone: '+91 98765 43210',
      address: 'Village Kheda, Taluka Daskroi, Ahmedabad, Gujarat',
      category: 'Vegetables',
      subCategory: 'Organic Vegetables',
      verificationStatus: 'verified',
      status: 'active',
      joinedAt: '2023-11-20',
      lastActive: '2024-12-28',
      products: 45,
      totalOrders: 234,
      revenue: 892000,
      rating: 4.8,
      totalReviews: 189,
      documents: ['GST Certificate', 'FSSAI License', 'Organic Certification', 'Land Documents'],
      bankVerified: true,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
    {
      id: 2,
      name: 'Sunrise Organics',
      owner: 'Priya Patel',
      email: 'contact@sunriseorganics.com',
      phone: '+91 98765 43212',
      address: 'Farm No. 12, Taluka Kalol, Gandhinagar, Gujarat',
      category: 'Fruits',
      subCategory: 'Organic Fruits',
      verificationStatus: 'pending',
      status: 'pending',
      joinedAt: '2024-11-10',
      lastActive: '2024-12-25',
      products: 0,
      totalOrders: 0,
      revenue: 0,
      rating: 0,
      totalReviews: 0,
      documents: ['GST Certificate', 'FSSAI License'],
      bankVerified: false,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
    {
      id: 3,
      name: 'Tropical Orchards',
      owner: 'Amit Shah',
      email: 'sales@tropicalorchards.com',
      phone: '+91 98765 43217',
      address: 'Village Vasan, Taluka Vadodara, Gujarat',
      category: 'Fruits',
      subCategory: 'Mangoes & Seasonal Fruits',
      verificationStatus: 'verified',
      status: 'suspended',
      joinedAt: '2024-02-28',
      lastActive: '2024-12-20',
      products: 28,
      totalOrders: 56,
      revenue: 178000,
      rating: 4.2,
      totalReviews: 45,
      documents: ['GST Certificate', 'FSSAI License', 'Export License'],
      bankVerified: true,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
    {
      id: 4,
      name: 'Divine Dairy',
      owner: 'Mahesh Desai',
      email: 'orders@divinedairy.com',
      phone: '+91 98765 43218',
      address: 'Dairy Farm, Village Navagam, Taluka Anand, Gujarat',
      category: 'Dairy',
      subCategory: 'A2 Milk Products',
      verificationStatus: 'verified',
      status: 'active',
      joinedAt: '2023-12-05',
      lastActive: '2024-12-28',
      products: 15,
      totalOrders: 134,
      revenue: 456000,
      rating: 4.6,
      totalReviews: 98,
      documents: ['GST Certificate', 'FSSAI License', 'Dairy License', 'Animal Health Certificates'],
      bankVerified: true,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
    {
      id: 5,
      name: 'Spice Garden',
      owner: 'Ramesh Joshi',
      email: 'export@spicegarden.com',
      phone: '+91 98765 43220',
      address: 'Spice Park, Village Unjha, Taluka Unjha, Mehsana, Gujarat',
      category: 'Spices',
      subCategory: 'Organic Spices',
      verificationStatus: 'pending',
      status: 'pending',
      joinedAt: '2024-12-01',
      lastActive: '2024-12-24',
      products: 0,
      totalOrders: 0,
      revenue: 0,
      rating: 0,
      totalReviews: 0,
      documents: ['GST Certificate'],
      bankVerified: false,
      gstVerified: true,
      fssaiVerified: false,
      avatar: null,
    },
    {
      id: 6,
      name: 'Golden Grains',
      owner: 'Suresh Mehta',
      email: 'sales@goldengrains.com',
      phone: '+91 98765 43222',
      address: 'Grain Market, Village Sidhpur, Taluka Sidhpur, Patan, Gujarat',
      category: 'Grains',
      subCategory: 'Wheat & Rice',
      verificationStatus: 'verified',
      status: 'active',
      joinedAt: '2023-10-15',
      lastActive: '2024-12-27',
      products: 22,
      totalOrders: 189,
      revenue: 678000,
      rating: 4.5,
      totalReviews: 134,
      documents: ['GST Certificate', 'FSSAI License', 'APMC License'],
      bankVerified: true,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
    {
      id: 7,
      name: 'Fresh Harvest Co.',
      owner: 'Kavya Reddy',
      email: 'info@freshharvest.com',
      phone: '+91 98765 43223',
      address: 'Village Chhatral, Taluka Kalol, Gandhinagar, Gujarat',
      category: 'Vegetables',
      subCategory: 'Leafy Greens',
      verificationStatus: 'rejected',
      status: 'inactive',
      joinedAt: '2024-09-20',
      lastActive: '2024-11-15',
      products: 12,
      totalOrders: 34,
      revenue: 89000,
      rating: 3.8,
      totalReviews: 28,
      documents: ['GST Certificate', 'FSSAI License'],
      bankVerified: false,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
    {
      id: 8,
      name: 'Nature\'s Basket',
      owner: 'Vikram Singh',
      email: 'orders@naturesbasket.com',
      phone: '+91 98765 43224',
      address: 'Farm 56, Village Adalaj, Taluka Gandhinagar, Gujarat',
      category: 'Fruits',
      subCategory: 'Exotic Fruits',
      verificationStatus: 'verified',
      status: 'active',
      joinedAt: '2024-01-08',
      lastActive: '2024-12-28',
      products: 38,
      totalOrders: 156,
      revenue: 567000,
      rating: 4.7,
      totalReviews: 112,
      documents: ['GST Certificate', 'FSSAI License', 'Organic Certification', 'Export License'],
      bankVerified: true,
      gstVerified: true,
      fssaiVerified: true,
      avatar: null,
    },
  ], []);

  const filteredFarmers = useMemo(() => {
    return allFarmers.filter((farmer) => {
      const matchesSearch = !searchQuery ||
        farmer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        farmer.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        farmer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        farmer.phone.includes(searchQuery) ||
        farmer.address.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesVerification = !filters.verificationStatus || farmer.verificationStatus === filters.verificationStatus;
      const matchesStatus = !filters.status || farmer.status === filters.status;
      const matchesCategory = !filters.category || farmer.category === filters.category;

      return matchesSearch && matchesVerification && matchesStatus && matchesCategory;
    });
  }, [allFarmers, searchQuery, filters]);

  const columns = useMemo(() => [
    {
      key: 'avatar',
      label: '',
      width: '50px',
      align: 'center',
      render: (_, row) => (
        <div className="admin-farmers__avatar">
          {row.avatar ? <img src={row.avatar} alt="" /> : row.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
        </div>
      ),
    },
    {
      key: 'farm',
      label: 'Farm / Owner',
      width: '250px',
      render: (_, row) => (
        <div className="admin-farmers__farm-cell">
          <div className="admin-farmers__farm-name">{row.name}</div>
          <div className="admin-farmers__farm-owner">{row.owner} • {row.category}</div>
          <div className="admin-farmers__farm-location">
            <MapPin size={12} /> {row.address.split(',').slice(0, 2).join(', ')}
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      width: '200px',
      render: (_, row) => (
        <div className="admin-farmers__contact">
          <div><Mail size={14} /> {row.email}</div>
          <div><Phone size={14} /> {row.phone}</div>
        </div>
      ),
    },
    {
      key: 'verification',
      label: 'Verification',
      align: 'center',
      width: '140px',
      render: (_, row) => (
        <div className="admin-farmers__verification">
          <span className={`admin-farmers__verification-badge admin-farmers__verification-badge--${row.verificationStatus}`}>
            {row.verificationStatus === 'verified' && <CheckCircle size={14} />}
            {row.verificationStatus === 'pending' && <Clock size={14} />}
            {row.verificationStatus === 'rejected' && <XCircle size={14} />}
            {row.verificationStatus.charAt(0).toUpperCase() + row.verificationStatus.slice(1)}
          </span>
          <div className="admin-farmers__doc-status">
            <span className={row.gstVerified ? 'verified' : 'pending'} title="GST">GST</span>
            <span className={row.fssaiVerified ? 'verified' : 'pending'} title="FSSAI">FSSAI</span>
            <span className={row.bankVerified ? 'verified' : 'pending'} title="Bank">Bank</span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '110px',
      render: (_, row) => (
        <span className={`admin-farmers__status-badge admin-farmers__status-badge--${row.status}`}>
          <Activity size={10} className={row.status === 'active' ? 'admin-farmers__status-dot' : ''} />
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      ),
    },
    {
      key: 'performance',
      label: 'Performance',
      align: 'center',
      width: '200px',
      render: (_, row) => (
        <div className="admin-farmers__performance">
          <div className="admin-farmers__perf-row">
            <span className="admin-farmers__perf-item">
              <Truck size={14} /> {row.totalOrders} Orders
            </span>
            <span className="admin-farmers__perf-item">
              <Star size={14} fill="#fbbf24" className="admin-farmers__star" /> {row.rating || '-'}
            </span>
          </div>
          <div className="admin-farmers__perf-row">
            <span className="admin-farmers__perf-item">
              <Award size={14} /> {row.products} Products
            </span>
            <span className="admin-farmers__perf-item">
              ₹{row.revenue.toLocaleString()}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'dates',
      label: 'Dates',
      width: '160px',
      render: (_, row) => (
        <div className="admin-farmers__dates">
          <div><span className="admin-farmers__date-label">Joined</span> {new Date(row.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</div>
          <div><span className="admin-farmers__date-label">Active</span> {new Date(row.lastActive).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '130px',
      render: (_, row) => (
        <div className="admin-farmers__actions">
          <button className="admin-farmers__action-btn" onClick={() => handleView(row)} aria-label="View" title="View">
            <Eye size={16} />
          </button>
          <button className="admin-farmers__action-btn" onClick={() => handleEdit(row)} aria-label="Edit" title="Edit">
            <Edit size={16} />
          </button>
          <div className="admin-farmers__dropdown">
            <button className="admin-farmers__action-btn admin-farmers__action-btn--dropdown" onClick={(e) => handleDropdownToggle(e, row.id)} aria-label="More" title="More">
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-farmers__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Details
                </button>
                <button role="menuitem" onClick={() => handleEdit(row)}>
                  <Edit size={14} /> Edit Profile
                </button>
                <button role="menuitem" onClick={() => handleDocuments(row)}>
                  <FileText size={14} /> View Documents
                </button>
                {row.verificationStatus === 'pending' && (
                  <>
                    <button role="menuitem" onClick={() => handleVerify(row)}>
                      <CheckCircle size={14} /> Approve Verification
                    </button>
                    <button role="menuitem" className="admin-farmers__dropdown-item--warning" onClick={() => handleReject(row)}>
                      <XCircle size={14} /> Reject Verification
                    </button>
                  </>
                )}
                {row.verificationStatus === 'verified' && row.status !== 'suspended' && (
                  <button role="menuitem" onClick={() => handleSuspend(row)}>
                    <UserX size={14} /> Suspend
                  </button>
                )}
                {row.status === 'suspended' && (
                  <button role="menuitem" onClick={() => handleActivate(row)}>
                    <UserCheck size={14} /> Activate
                  </button>
                )}
                <hr />
                <button role="menuitem" className="admin-farmers__dropdown-item--danger" onClick={() => handleDelete(row)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ], []);

  const handleDropdownToggle = (e, id) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const handleSearch = (query) => setSearchQuery(query);

  const handleFilterChange = (newValues) => setFilterValues(newValues);

  const handleClearFilters = () => {
    setFilterValues({
      verificationStatus: '',
      status: '',
      category: '',
      dateRange: { start: '', end: '' },
    });
    setSearchQuery('');
  };

  const handleApplyFilters = () => {
    setFilters({ ...filterValues });
    setShowFilters(false);
  };

  const handleSelectionChange = (selected) => setSelectedRows(selected);

  const handleBulkAction = (action) => {
    if (selectedRows.length === 0) return;
    if (confirm(`${action} ${selectedRows.length} selected farmers?`)) {
      alert(`${action} completed for ${selectedRows.length} farmers`);
      setSelectedRows([]);
    }
  };

  const handleView = (row) => alert(`View farmer: ${row.name} (${row.owner})`);
  const handleEdit = (row) => {
    setEditingFarmer(row);
    setEditForm({
      name: row.name,
      owner: row.owner,
      email: row.email,
      phone: row.phone,
      address: row.address,
      category: row.category,
      subCategory: row.subCategory || '',
      pincode: row.pincode || '',
      verificationStatus: row.verificationStatus,
      status: row.status,
    });
    setShowAddModal(false);
  };
  const handleDocuments = (row) => alert(`View documents for: ${row.name}\nDocuments: ${row.documents.join(', ')}`);

  const handleSaveFarmer = () => {
    if (!validateForm()) return;

    if (editingFarmer) {
      alert(`Updated farmer: ${editForm.name}`);
    } else {
      alert(`Created farmer: ${editForm.name}`);
    }
    setEditingFarmer(null);
    setShowAddModal(false);
    resetForm();
  };

  const handleVerify = (row) => {
    if (confirm(`Approve verification for ${row.name} (${row.owner})?`)) {
      alert(`Farmer ${row.name} verified successfully!`);
    }
  };

  const handleReject = (row) => {
    const reason = prompt(`Reject verification for ${row.name}. Please provide a reason:`);
    if (reason) {
      alert(`Farmer ${row.name} verification rejected. Reason: ${reason}`);
    }
  };

  const handleSuspend = (row) => {
    if (confirm(`Suspend farmer ${row.name}?`)) {
      alert(`Farmer ${row.name} suspended!`);
    }
  };

  const handleActivate = (row) => {
    if (confirm(`Activate farmer ${row.name}?`)) {
      alert(`Farmer ${row.name} activated!`);
    }
  };

  const handleDelete = (row) => {
    if (confirm(`Delete farmer ${row.name}? This action cannot be undone.`)) {
      alert(`Farmer ${row.name} deleted!`);
    }
  };

  const filterConfig = useMemo(() => [
    {
      key: 'verificationStatus',
      label: 'Verification',
      type: 'select',
      options: [
        { value: 'verified', label: 'Verified' },
        { value: 'pending', label: 'Pending' },
        { value: 'rejected', label: 'Rejected' },
      ],
      width: '180px',
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'pending', label: 'Pending' },
        { value: 'suspended', label: 'Suspended' },
      ],
      width: '180px',
    },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: [
        { value: 'Vegetables', label: 'Vegetables' },
        { value: 'Fruits', label: 'Fruits' },
        { value: 'Grains', label: 'Grains' },
        { value: 'Dairy', label: 'Dairy' },
        { value: 'Spices', label: 'Spices' },
      ],
      width: '180px',
    },
    {
      key: 'dateRange',
      label: 'Joined Date',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], []);

  // Stats for header
  const stats = useMemo(() => ({
    total: allFarmers.length,
    verified: allFarmers.filter(f => f.verificationStatus === 'verified').length,
    pending: allFarmers.filter(f => f.verificationStatus === 'pending').length,
    rejected: allFarmers.filter(f => f.verificationStatus === 'rejected').length,
    active: allFarmers.filter(f => f.status === 'active').length,
  }), [allFarmers]);

  return (
    <div className="admin-farmers">
      <div className="admin-farmers__header">
        <div>
          <h1 className="admin-farmers__title">Manage Farmers</h1>
          <p className="admin-farmers__subtitle">Farmer verification, onboarding, and management</p>
        </div>
        <button className="admin-farmers__btn admin-farmers__btn--primary" onClick={() => { setEditingFarmer(null); setShowAddModal(true); resetForm(); }}>
          <UserPlus size={18} />
          <span>Add Farmer</span>
        </button>
      </div>

      {/* Verification Stats */}
      <div className="admin-farmers__stats-bar">
        <div className="admin-farmers__stat-item admin-farmers__stat-item--total">
          <span className="admin-farmers__stat-value">{stats.total}</span>
          <span className="admin-farmers__stat-label">Total Farmers</span>
        </div>
        <div className="admin-farmers__stat-item admin-farmers__stat-item--verified">
          <span className="admin-farmers__stat-value">{stats.verified}</span>
          <span className="admin-farmers__stat-label">Verified</span>
        </div>
        <div className="admin-farmers__stat-item admin-farmers__stat-item--pending">
          <span className="admin-farmers__stat-value">{stats.pending}</span>
          <span className="admin-farmers__stat-label">Pending Review</span>
        </div>
        <div className="admin-farmers__stat-item admin-farmers__stat-item--rejected">
          <span className="admin-farmers__stat-value">{stats.rejected}</span>
          <span className="admin-farmers__stat-label">Rejected</span>
        </div>
        <div className="admin-farmers__stat-item admin-farmers__stat-item--active">
          <span className="admin-farmers__stat-value">{stats.active}</span>
          <span className="admin-farmers__stat-label">Active</span>
        </div>
      </div>

      <div className="admin-farmers__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by farm name, owner, email, phone, address..."
          showFilterButton={true}
          onFilterClick={() => setShowFilters(!showFilters)}
          filterButtonActive={showFilters}
        />

        {showFilters && (
          <AdminFilters
            filters={filterConfig}
            values={filterValues}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            onApply={handleApplyFilters}
            collapsed={false}
          />
        )}
      </div>

      <AdminTable
        columns={columns}
        data={filteredFarmers}
        keyField="id"
        selectable={true}
        onSelectionChange={handleSelectionChange}
        selectedRows={selectedRows}
        pagination={{ pageSize: 10, pageSizeOptions: [10, 25, 50, 100] }}
        hoverable={true}
        striped={true}
        emptyMessage="No farmers found matching your criteria"
        loading={false}
      />

      {selectedRows.length > 0 && (
        <div className="admin-farmers__bulk-actions">
          <span>{selectedRows.length} farmers selected</span>
          <div className="admin-farmers__bulk-buttons">
            <button className="admin-farmers__bulk-btn" onClick={() => handleBulkAction('Verify')}>
              Verify
            </button>
            <button className="admin-farmers__bulk-btn" onClick={() => handleBulkAction('Suspend')}>
              Suspend
            </button>
            <button className="admin-farmers__bulk-btn" onClick={() => handleBulkAction('Activate')}>
              Activate
            </button>
            <button className="admin-farmers__bulk-btn admin-farmers__bulk-btn--danger" onClick={() => handleBulkAction('Delete')}>
              Delete
            </button>
            <button className="admin-farmers__bulk-btn" onClick={() => handleBulkAction('Export')}>
              Export
            </button>
          </div>
        </div>
      )}

      {(editingFarmer || showAddModal) && (
        <div className="admin-farmers__modal-overlay" onClick={() => { setEditingFarmer(null); setShowAddModal(false); resetForm(); }}>
          <div className="admin-farmers__modal" onClick={e => e.stopPropagation()}>
            <div className="admin-farmers__modal-header">
              <h3>{editingFarmer ? 'Edit Farmer' : 'Add New Farmer'}</h3>
              <button className="admin-farmers__modal-close" onClick={() => { setEditingFarmer(null); setShowAddModal(false); resetForm(); }} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="admin-farmers__modal-body">
              <form>
                <div className="admin-farmers__form-group">
                  <label htmlFor="farmName">Farm Name <span className="required">*</span></label>
                  <input
                    type="text"
                    id="farmName"
                    value={editForm.name}
                    onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter farm name"
                    aria-invalid={!!formErrors.name}
                    aria-describedby={formErrors.name ? 'nameError' : undefined}
                  />
                  {formErrors.name && (
                    <ErrorMessage type="error" message={formErrors.name} id="nameError" />
                  )}
                </div>

                <div className="admin-farmers__form-row">
                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmOwner">Owner Name <span className="required">*</span></label>
                    <input
                      type="text"
                      id="farmOwner"
                      value={editForm.owner}
                      onChange={e => setEditForm(prev => ({ ...prev, owner: e.target.value }))}
                      placeholder="Enter owner name"
                      aria-invalid={!!formErrors.owner}
                      aria-describedby={formErrors.owner ? 'ownerError' : undefined}
                    />
                    {formErrors.owner && (
                      <ErrorMessage type="error" message={formErrors.owner} id="ownerError" />
                    )}
                  </div>

                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmEmail">Email <span className="required">*</span></label>
                    <input
                      type="email"
                      id="farmEmail"
                      value={editForm.email}
                      onChange={e => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="Enter email"
                      aria-invalid={!!formErrors.email}
                      aria-describedby={formErrors.email ? 'emailError' : undefined}
                    />
                    {formErrors.email && (
                      <ErrorMessage type="error" message={formErrors.email} id="emailError" />
                    )}
                  </div>
                </div>

                <div className="admin-farmers__form-row">
                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmPhone">Phone <span className="required">*</span></label>
                    <input
                      type="tel"
                      id="farmPhone"
                      value={editForm.phone}
                      onChange={e => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="Enter phone number"
                      aria-invalid={!!formErrors.phone}
                      aria-describedby={formErrors.phone ? 'phoneError' : undefined}
                    />
                    {formErrors.phone && (
                      <ErrorMessage type="error" message={formErrors.phone} id="phoneError" />
                    )}
                  </div>

                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmPincode">Pincode</label>
                    <input
                      type="text"
                      id="farmPincode"
                      value={editForm.pincode}
                      onChange={e => setEditForm(prev => ({ ...prev, pincode: e.target.value }))}
                      placeholder="Enter 6-digit pincode"
                      aria-invalid={!!formErrors.pincode}
                      aria-describedby={formErrors.pincode ? 'pincodeError' : undefined}
                    />
                    {formErrors.pincode && (
                      <ErrorMessage type="error" message={formErrors.pincode} id="pincodeError" />
                    )}
                  </div>
                </div>

                <div className="admin-farmers__form-group">
                  <label htmlFor="farmAddress">Address <span className="required">*</span></label>
                  <textarea
                    id="farmAddress"
                    value={editForm.address}
                    onChange={e => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Enter full address"
                    rows={3}
                    aria-invalid={!!formErrors.address}
                    aria-describedby={formErrors.address ? 'addressError' : undefined}
                  />
                  {formErrors.address && (
                    <ErrorMessage type="error" message={formErrors.address} id="addressError" />
                  )}
                </div>

                <div className="admin-farmers__form-row">
                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmCategory">Category <span className="required">*</span></label>
                    <select
                      id="farmCategory"
                      value={editForm.category}
                      onChange={e => setEditForm(prev => ({ ...prev, category: e.target.value }))}
                      aria-invalid={!!formErrors.category}
                      aria-describedby={formErrors.category ? 'categoryError' : undefined}
                    >
                      <option value="Vegetables">Vegetables</option>
                      <option value="Fruits">Fruits</option>
                      <option value="Grains">Grains</option>
                      <option value="Dairy">Dairy</option>
                      <option value="Spices">Spices</option>
                    </select>
                    {formErrors.category && (
                      <ErrorMessage type="error" message={formErrors.category} id="categoryError" />
                    )}
                  </div>

                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmSubCategory">Sub-Category</label>
                    <input
                      type="text"
                      id="farmSubCategory"
                      value={editForm.subCategory}
                      onChange={e => setEditForm(prev => ({ ...prev, subCategory: e.target.value }))}
                      placeholder="Enter sub-category"
                    />
                  </div>
                </div>

                <div className="admin-farmers__form-row">
                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmVerificationStatus">Verification Status <span className="required">*</span></label>
                    <select
                      id="farmVerificationStatus"
                      value={editForm.verificationStatus}
                      onChange={e => setEditForm(prev => ({ ...prev, verificationStatus: e.target.value }))}
                      aria-invalid={!!formErrors.verificationStatus}
                      aria-describedby={formErrors.verificationStatus ? 'verificationStatusError' : undefined}
                    >
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    {formErrors.verificationStatus && (
                      <ErrorMessage type="error" message={formErrors.verificationStatus} id="verificationStatusError" />
                    )}
                  </div>

                  <div className="admin-farmers__form-group">
                    <label htmlFor="farmStatus">Status <span className="required">*</span></label>
                    <select
                      id="farmStatus"
                      value={editForm.status}
                      onChange={e => setEditForm(prev => ({ ...prev, status: e.target.value }))}
                      aria-invalid={!!formErrors.status}
                      aria-describedby={formErrors.status ? 'statusError' : undefined}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="pending">Pending</option>
                      <option value="suspended">Suspended</option>
                    </select>
                    {formErrors.status && (
                      <ErrorMessage type="error" message={formErrors.status} id="statusError" />
                    )}
                  </div>
                </div>
              </form>
            </div>
            <div className="admin-farmers__modal-footer">
              <button className="admin-farmers__btn admin-farmers__btn--secondary" onClick={() => { setEditingFarmer(null); setShowAddModal(false); resetForm(); }}>
                Cancel
              </button>
              <button className="admin-farmers__btn admin-farmers__btn--primary" onClick={handleSaveFarmer}>
                <Save size={16} />
                {editingFarmer ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminFarmers;