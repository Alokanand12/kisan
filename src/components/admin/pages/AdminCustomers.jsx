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
  Mail,
  Phone,
  Activity,
  Eye,
  MapPin,
  Package,
  Heart,
  CreditCard,
  DollarSign,
  Clock,
  Calendar,
  UserCheck,
  UserX,
  Shield,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import './AdminCustomers.css';

function AdminCustomers() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    status: '',
    tier: '',
    dateRange: { start: '', end: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);

  // Mock customer data
  const allCustomers = useMemo(() => [
    {
      id: 1,
      name: 'Priya Sharma',
      email: 'priya.sharma@email.com',
      phone: '+91 98765 43211',
      address: 'Flat 302, Sunrise Apartments, Satellite, Ahmedabad, Gujarat',
      status: 'active',
      tier: 'premium',
      joinedAt: '2024-02-20',
      lastActive: '2024-12-28',
      lastOrder: '2024-12-27',
      totalOrders: 12,
      totalSpent: 45000,
      avgOrderValue: 3750,
      wishlistItems: 8,
      savedAddresses: 3,
      paymentMethods: 2,
      avatar: null,
    },
    {
      id: 2,
      name: 'Amit Patel',
      email: 'amit.patel@email.com',
      phone: '+91 98765 43213',
      address: 'B-45, Green Valley Society, Thaltej, Ahmedabad, Gujarat',
      status: 'active',
      tier: 'gold',
      joinedAt: '2024-03-05',
      lastActive: '2024-12-27',
      lastOrder: '2024-12-25',
      totalOrders: 8,
      totalSpent: 28000,
      avgOrderValue: 3500,
      wishlistItems: 5,
      savedAddresses: 2,
      paymentMethods: 1,
      avatar: null,
    },
    {
      id: 3,
      name: 'Neha Gupta',
      email: 'neha.gupta@email.com',
      phone: '+91 98765 43219',
      address: 'House No. 12, Sector 7, Gandhinagar, Gujarat',
      status: 'active',
      tier: 'silver',
      joinedAt: '2024-04-18',
      lastActive: '2024-12-27',
      lastOrder: '2024-12-20',
      totalOrders: 15,
      totalSpent: 52000,
      avgOrderValue: 3467,
      wishlistItems: 12,
      savedAddresses: 4,
      paymentMethods: 3,
      avatar: null,
    },
    {
      id: 4,
      name: 'Deepak Singh',
      email: 'deepak.singh@email.com',
      phone: '+91 98765 43216',
      address: 'Plot 56, Shyamal Cross Road, Satellite, Ahmedabad, Gujarat',
      status: 'inactive',
      tier: 'bronze',
      joinedAt: '2024-05-12',
      lastActive: '2024-10-15',
      lastOrder: '2024-09-28',
      totalOrders: 3,
      totalSpent: 8500,
      avgOrderValue: 2833,
      wishlistItems: 2,
      savedAddresses: 1,
      paymentMethods: 1,
      avatar: null,
    },
    {
      id: 5,
      name: 'Rahul Mehta',
      email: 'rahul.mehta@email.com',
      phone: '+91 98765 43221',
      address: 'Office 401, Business Hub, SG Highway, Ahmedabad, Gujarat',
      status: 'active',
      tier: 'platinum',
      joinedAt: '2024-03-22',
      lastActive: '2024-12-25',
      lastOrder: '2024-12-24',
      totalOrders: 67,
      totalSpent: 1340000,
      avgOrderValue: 20000,
      wishlistItems: 0,
      savedAddresses: 5,
      paymentMethods: 4,
      avatar: null,
    },
    {
      id: 6,
      name: 'Kavya Reddy',
      email: 'kavya.reddy@email.com',
      phone: '+91 98765 43225',
      address: 'Villa 12, Palm Springs, Bopal, Ahmedabad, Gujarat',
      status: 'active',
      tier: 'gold',
      joinedAt: '2024-06-30',
      lastActive: '2024-12-26',
      lastOrder: '2024-12-22',
      totalOrders: 24,
      totalSpent: 89000,
      avgOrderValue: 3708,
      wishlistItems: 15,
      savedAddresses: 3,
      paymentMethods: 2,
      avatar: null,
    },
    {
      id: 7,
      name: 'Vikram Singh',
      email: 'vikram.singh@email.com',
      phone: '+91 98765 43226',
      address: 'A-78, Nandanvan Society, Nikol, Ahmedabad, Gujarat',
      status: 'active',
      tier: 'silver',
      joinedAt: '2024-07-15',
      lastActive: '2024-12-28',
      lastOrder: '2024-12-26',
      totalOrders: 18,
      totalSpent: 67000,
      avgOrderValue: 3722,
      wishlistItems: 9,
      savedAddresses: 2,
      paymentMethods: 2,
      avatar: null,
    },
    {
      id: 8,
      name: 'Anjali Desai',
      email: 'anjali.desai@email.com',
      phone: '+91 98765 43227',
      address: 'Flat 101, Orchid Residency, Vastrapur, Ahmedabad, Gujarat',
      status: 'pending',
      tier: 'bronze',
      joinedAt: '2024-12-20',
      lastActive: '2024-12-21',
      lastOrder: null,
      totalOrders: 0,
      totalSpent: 0,
      avgOrderValue: 0,
      wishlistItems: 3,
      savedAddresses: 1,
      paymentMethods: 0,
      avatar: null,
    },
    {
      id: 9,
      name: 'Suresh Mehta',
      email: 'suresh.mehta@email.com',
      phone: '+91 98765 43228',
      address: 'Shop 45, Vegetable Market, Kalupur, Ahmedabad, Gujarat',
      status: 'active',
      tier: 'gold',
      joinedAt: '2023-11-10',
      lastActive: '2024-12-27',
      lastOrder: '2024-12-26',
      totalOrders: 34,
      totalSpent: 156000,
      avgOrderValue: 4588,
      wishlistItems: 0,
      savedAddresses: 2,
      paymentMethods: 1,
      avatar: null,
    },
    {
      id: 10,
      name: 'Meera Joshi',
      email: 'meera.joshi@email.com',
      phone: '+91 98765 43229',
      address: 'Bungalow 8, Shilaj Road, Thaltej, Ahmedabad, Gujarat',
      status: 'suspended',
      tier: 'silver',
      joinedAt: '2024-02-14',
      lastActive: '2024-11-30',
      lastOrder: '2024-11-15',
      totalOrders: 22,
      totalSpent: 78000,
      avgOrderValue: 3545,
      wishlistItems: 6,
      savedAddresses: 3,
      paymentMethods: 2,
      avatar: null,
    },
  ], []);

  const filteredCustomers = useMemo(() => {
    return allCustomers.filter((customer) => {
      const matchesSearch = !searchQuery ||
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.phone.includes(searchQuery) ||
        customer.address.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = !filters.status || customer.status === filters.status;
      const matchesTier = !filters.tier || customer.tier === filters.tier;

      return matchesSearch && matchesStatus && matchesTier;
    });
  }, [allCustomers, searchQuery, filters]);

  const columns = useMemo(() => [
    {
      key: 'avatar',
      label: '',
      width: '50px',
      align: 'center',
      render: (_, row) => (
        <div className="admin-customers__avatar">
          {row.avatar ? <img src={row.avatar} alt="" /> : row.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Customer',
      width: '220px',
      render: (_, row) => (
        <div className="admin-customers__name-cell">
          <div className="admin-customers__customer-name">{row.name}</div>
          <div className="admin-customers__customer-tier admin-customers__customer-tier--{row.tier}">{row.tier}</div>
        </div>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      width: '200px',
      render: (_, row) => (
        <div className="admin-customers__contact">
          <div><Mail size={14} /> {row.email}</div>
          <div><Phone size={14} /> {row.phone}</div>
        </div>
      ),
    },
    {
      key: 'address',
      label: 'Primary Address',
      width: '250px',
      render: (_, row) => (
        <div className="admin-customers__address">
          <MapPin size={14} /> {row.address.length > 50 ? row.address.substring(0, 50) + '...' : row.address}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '110px',
      render: (_, row) => (
        <span className={`admin-customers__status-badge admin-customers__status-badge--${row.status}`}>
          <Activity size={10} className={row.status === 'active' ? 'admin-customers__status-dot' : ''} />
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      ),
    },
    {
      key: 'orders',
      label: 'Orders',
      align: 'center',
      width: '100px',
      render: (_, row) => (
        <div className="admin-customers__orders">
          <span className="admin-customers__orders-count">{row.totalOrders}</span>
          <span className="admin-customers__orders-label">orders</span>
        </div>
      ),
    },
    {
      key: 'spending',
      label: 'Total Spent',
      align: 'right',
      width: '140px',
      render: (_, row) => (
        <div className="admin-customers__spending">
          <span className="admin-customers__spending-total">₹{row.totalSpent.toLocaleString()}</span>
          <span className="admin-customers__spending-avg">Avg: ₹{row.avgOrderValue.toLocaleString()}</span>
        </div>
      ),
    },
    {
      key: 'activity',
      label: 'Activity',
      width: '180px',
      render: (_, row) => (
        <div className="admin-customers__activity">
          <div className="admin-customers__activity-row">
            <Calendar size={12} />
            <span>Last Order: {row.lastOrder ? new Date(row.lastOrder).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : 'Never'}</span>
          </div>
          <div className="admin-customers__activity-row">
            <Clock size={12} />
            <span>Active: {new Date(row.lastActive).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'engagement',
      label: 'Engagement',
      align: 'center',
      width: '140px',
      render: (_, row) => (
        <div className="admin-customers__engagement">
          <span className="admin-customers__engage-item" title="Wishlist">
            <Heart size={14} /> {row.wishlistItems}
          </span>
          <span className="admin-customers__engage-item" title="Addresses">
            <MapPin size={14} /> {row.savedAddresses}
          </span>
          <span className="admin-customers__engage-item" title="Payment Methods">
            <CreditCard size={14} /> {row.paymentMethods}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '120px',
      render: (_, row) => (
        <div className="admin-customers__actions">
          <button className="admin-customers__action-btn" onClick={() => handleView(row)} aria-label="View" title="View">
            <Eye size={16} />
          </button>
          <button className="admin-customers__action-btn" onClick={() => handleEdit(row)} aria-label="Edit" title="Edit">
            <Edit size={16} />
          </button>
          <div className="admin-customers__dropdown">
            <button className="admin-customers__action-btn admin-customers__action-btn--dropdown" onClick={(e) => handleDropdownToggle(e, row.id)} aria-label="More" title="More">
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-customers__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Profile
                </button>
                <button role="menuitem" onClick={() => handleEdit(row)}>
                  <Edit size={14} /> Edit
                </button>
                <button role="menuitem" onClick={() => handleOrders(row)}>
                  <Package size={14} /> View Orders
                </button>
                <button role="menuitem" onClick={() => handleWishlist(row)}>
                  <Heart size={14} /> View Wishlist
                </button>
                <button role="menuitem" onClick={() => handleAddresses(row)}>
                  <MapPin size={14} /> Manage Addresses
                </button>
                <hr />
                {row.status !== 'suspended' && (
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
                <button role="menuitem" className="admin-customers__dropdown-item--danger" onClick={() => handleDelete(row)}>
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
      status: '',
      tier: '',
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
    if (confirm(`${action} ${selectedRows.length} selected customers?`)) {
      alert(`${action} completed for ${selectedRows.length} customers`);
      setSelectedRows([]);
    }
  };

  const handleView = (row) => alert(`View customer: ${row.name} (${row.email})`);
  const handleEdit = (row) => alert(`Edit customer: ${row.name}`);
  const handleOrders = (row) => alert(`View orders for: ${row.name} (${row.totalOrders} orders)`);
  const handleWishlist = (row) => alert(`View wishlist for: ${row.name} (${row.wishlistItems} items)`);
  const handleAddresses = (row) => alert(`Manage addresses for: ${row.name} (${row.savedAddresses} addresses)`);

  const handleSuspend = (row) => {
    if (confirm(`Suspend customer ${row.name}?`)) {
      alert(`Customer ${row.name} suspended!`);
    }
  };

  const handleActivate = (row) => {
    if (confirm(`Activate customer ${row.name}?`)) {
      alert(`Customer ${row.name} activated!`);
    }
  };

  const handleDelete = (row) => {
    if (confirm(`Delete customer ${row.name}? This action cannot be undone.`)) {
      alert(`Customer ${row.name} deleted!`);
    }
  };

  const filterConfig = useMemo(() => [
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
      key: 'tier',
      label: 'Tier',
      type: 'select',
      options: [
        { value: 'platinum', label: 'Platinum' },
        { value: 'gold', label: 'Gold' },
        { value: 'silver', label: 'Silver' },
        { value: 'bronze', label: 'Bronze' },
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
    total: allCustomers.length,
    active: allCustomers.filter(c => c.status === 'active').length,
    inactive: allCustomers.filter(c => c.status === 'inactive').length,
    pending: allCustomers.filter(c => c.status === 'pending').length,
    suspended: allCustomers.filter(c => c.status === 'suspended').length,
    totalRevenue: allCustomers.reduce((sum, c) => sum + c.totalSpent, 0),
    avgOrderValue: allCustomers.reduce((sum, c) => sum + c.avgOrderValue, 0) / allCustomers.length || 0,
  }), [allCustomers]);

  return (
    <div className="admin-customers">
      <div className="admin-customers__header">
        <div>
          <h1 className="admin-customers__title">Manage Customers</h1>
          <p className="admin-customers__subtitle">Customer management, support, and insights</p>
        </div>
        <button className="admin-customers__btn admin-customers__btn--primary">
          <UserPlus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Customer Stats */}
      <div className="admin-customers__stats-bar">
        <div className="admin-customers__stat-item admin-customers__stat-item--total">
          <span className="admin-customers__stat-value">{stats.total}</span>
          <span className="admin-customers__stat-label">Total Customers</span>
        </div>
        <div className="admin-customers__stat-item admin-customers__stat-item--active">
          <span className="admin-customers__stat-value">{stats.active}</span>
          <span className="admin-customers__stat-label">Active</span>
        </div>
        <div className="admin-customers__stat-item admin-customers__stat-item--inactive">
          <span className="admin-customers__stat-value">{stats.inactive}</span>
          <span className="admin-customers__stat-label">Inactive</span>
        </div>
        <div className="admin-customers__stat-item admin-customers__stat-item--revenue">
          <span className="admin-customers__stat-value">₹{(stats.totalRevenue / 100000).toFixed(1)}L</span>
          <span className="admin-customers__stat-label">Total Revenue</span>
        </div>
        <div className="admin-customers__stat-item admin-customers__stat-item--avg">
          <span className="admin-customers__stat-value">₹{Math.round(stats.avgOrderValue).toLocaleString()}</span>
          <span className="admin-customers__stat-label">Avg Order Value</span>
        </div>
      </div>

      <div className="admin-customers__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by name, email, phone, address..."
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
        data={filteredCustomers}
        keyField="id"
        selectable={true}
        onSelectionChange={handleSelectionChange}
        selectedRows={selectedRows}
        pagination={{ pageSize: 10, pageSizeOptions: [10, 25, 50, 100] }}
        hoverable={true}
        striped={true}
        emptyMessage="No customers found matching your criteria"
        loading={false}
      />

      {selectedRows.length > 0 && (
        <div className="admin-customers__bulk-actions">
          <span>{selectedRows.length} customers selected</span>
          <div className="admin-customers__bulk-buttons">
            <button className="admin-customers__bulk-btn" onClick={() => handleBulkAction('Suspend')}>
              Suspend
            </button>
            <button className="admin-customers__bulk-btn" onClick={() => handleBulkAction('Activate')}>
              Activate
            </button>
            <button className="admin-customers__bulk-btn admin-customers__bulk-btn--danger" onClick={() => handleBulkAction('Delete')}>
              Delete
            </button>
            <button className="admin-customers__bulk-btn" onClick={() => handleBulkAction('Export')}>
              Export
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCustomers;