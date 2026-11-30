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
  X,
  Save,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired, validateEmail, validateMobile } from '../../../utils/validation';
import { ErrorMessage } from '../../common/ErrorMessage';
import './AdminUsers.css';

function AdminUsers() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    role: '',
    status: '',
    dateRange: { start: '', end: '' },
  });
  const [filterValues, setFilterValues] = useState({
    role: '',
    status: '',
    dateRange: { start: '', end: '' },
  });
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', role: 'customer', status: 'active' });
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(editForm.name)) {
      newErrors.name = 'Name is required';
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

    if (!validateRequired(editForm.role)) {
      newErrors.role = 'Role is required';
    }

    if (!validateRequired(editForm.status)) {
      newErrors.status = 'Status is required';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setEditForm({ name: '', email: '', phone: '', role: 'customer', status: 'active' });
    setFormErrors({});
  };

  // Mock user data
  const allUsers = useMemo(() => [
    { id: 1, name: 'Rajesh Kumar', email: 'rajesh.kumar@email.com', phone: '+91 98765 43210', role: 'farmer', status: 'active', verified: true, joinedAt: '2024-01-15', lastActive: '2024-12-20', orders: 45, revenue: 125000, avatar: null },
    { id: 2, name: 'Priya Sharma', email: 'priya.sharma@email.com', phone: '+91 98765 43211', role: 'customer', status: 'active', verified: true, joinedAt: '2024-02-20', lastActive: '2024-12-28', orders: 12, revenue: 45000, avatar: null },
    { id: 3, name: 'Sunrise Organics', email: 'contact@sunriseorganics.com', phone: '+91 98765 43212', role: 'farmer', status: 'pending', verified: false, joinedAt: '2024-11-10', lastActive: '2024-12-25', orders: 0, revenue: 0, avatar: null },
    { id: 4, name: 'Amit Patel', email: 'amit.patel@email.com', phone: '+91 98765 43213', role: 'customer', status: 'active', verified: true, joinedAt: '2024-03-05', lastActive: '2024-12-27', orders: 8, revenue: 28000, avatar: null },
    { id: 5, name: 'Green Fields Farm', email: 'info@greenfieldsfarm.com', phone: '+91 98765 43214', role: 'farmer', status: 'active', verified: true, joinedAt: '2023-11-20', lastActive: '2024-12-28', orders: 234, revenue: 892000, avatar: null },
    { id: 6, name: 'Wholesale Mart', email: 'procurement@wholesalemart.com', phone: '+91 98765 43215', role: 'bulk', status: 'active', verified: true, joinedAt: '2024-01-10', lastActive: '2024-12-26', orders: 89, revenue: 2100000, avatar: null },
    { id: 7, name: 'Deepak Singh', email: 'deepak.singh@email.com', phone: '+91 98765 43216', role: 'customer', status: 'inactive', verified: true, joinedAt: '2024-05-12', lastActive: '2024-10-15', orders: 3, revenue: 8500, avatar: null },
    { id: 8, name: 'Tropical Orchards', email: 'sales@tropicalorchards.com', phone: '+91 98765 43217', role: 'farmer', status: 'suspended', verified: true, joinedAt: '2024-02-28', lastActive: '2024-12-20', orders: 56, revenue: 178000, avatar: null },
    { id: 9, name: 'Divine Dairy', email: 'orders@divinedairy.com', phone: '+91 98765 43218', role: 'farmer', status: 'active', verified: true, joinedAt: '2023-12-05', lastActive: '2024-12-28', orders: 134, revenue: 456000, avatar: null },
    { id: 10, name: 'Neha Gupta', email: 'neha.gupta@email.com', phone: '+91 98765 43219', role: 'customer', status: 'active', verified: true, joinedAt: '2024-04-18', lastActive: '2024-12-27', orders: 15, revenue: 52000, avatar: null },
    { id: 11, name: 'Spice Garden', email: 'export@spicegarden.com', phone: '+91 98765 43220', role: 'farmer', status: 'pending', verified: false, joinedAt: '2024-12-01', lastActive: '2024-12-24', orders: 0, revenue: 0, avatar: null },
    { id: 12, name: 'Rahul Mehta', email: 'rahul.mehta@email.com', phone: '+91 98765 43221', role: 'bulk', status: 'active', verified: true, joinedAt: '2024-03-22', lastActive: '2024-12-25', orders: 67, revenue: 1340000, avatar: null },
  ], []);

  // Filter users based on search and filters
  const filteredUsers = useMemo(() => {
    return allUsers.filter((user) => {
      const matchesSearch = !searchQuery ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.phone.includes(searchQuery);

      const matchesRole = !filterValues.role || user.role === filterValues.role;
      const matchesStatus = !filterValues.status || user.status === filterValues.status;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [allUsers, searchQuery, filterValues]);

  // Table columns
  const columns = useMemo(() => [
    {
      key: 'avatar',
      label: '',
      width: '50px',
      align: 'center',
      render: (_, row) => (
        <div className="admin-users__avatar">
          {row.avatar ? (
            <img src={row.avatar} alt="" />
          ) : (
            row.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
          )}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      render: (_, row) => (
        <div className="admin-users__user-cell">
          <span className="admin-users__user-name">{row.name}</span>
          <span className="admin-users__user-role admin-users__user-role--{row.role}">{row.role}</span>
        </div>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (_, row) => (
        <div className="admin-users__contact-cell">
          <div className="admin-users__contact-row">
            <Mail size={14} />
            <span>{row.email}</span>
          </div>
          <div className="admin-users__contact-row">
            <Phone size={14} />
            <span>{row.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      render: (_, row) => (
        <span className={`admin-users__status-badge admin-users__status-badge--${row.status}`}>
          <Activity size={10} className={row.status === 'active' ? 'admin-users__status-dot' : ''} />
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      ),
    },
    {
      key: 'verified',
      label: 'Verified',
      align: 'center',
      width: '100px',
      render: (_, row) => (
        <span className={`admin-users__verified-badge ${row.verified ? 'admin-users__verified-badge--yes' : 'admin-users__verified-badge--no'}`}>
          {row.verified ? (
            <>
              <UserCheck size={14} />
              Verified
            </>
          ) : (
            <>
              <UserX size={14} />
              Pending
            </>
          )}
        </span>
      ),
    },
    {
      key: 'stats',
      label: 'Activity',
      align: 'center',
      width: '150px',
      render: (_, row) => (
        <div className="admin-users__stats">
          <span className="admin-users__stat">
            <span className="admin-users__stat-value">{row.orders}</span>
            <span className="admin-users__stat-label">Orders</span>
          </span>
          <span className="admin-users__stat">
            <span className="admin-users__stat-value">₹{row.revenue.toLocaleString()}</span>
            <span className="admin-users__stat-label">Revenue</span>
          </span>
        </div>
      ),
    },
    {
      key: 'dates',
      label: 'Dates',
      width: '180px',
      render: (_, row) => (
        <div className="admin-users__dates">
          <div className="admin-users__date-row">
            <span className="admin-users__date-label">Joined</span>
            <span className="admin-users__date-value">{new Date(row.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
          <div className="admin-users__date-row">
            <span className="admin-users__date-label">Last Active</span>
            <span className="admin-users__date-value">{new Date(row.lastActive).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '120px',
      render: (_, row) => (
        <div className="admin-users__actions">
          <button
            className="admin-users__action-btn"
            onClick={() => handleView(row)}
            aria-label="View user"
            title="View"
          >
            <Eye size={16} />
          </button>
          <button
            className="admin-users__action-btn"
            onClick={() => handleEdit(row)}
            aria-label="Edit user"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <div className="admin-users__dropdown">
            <button
              className="admin-users__action-btn admin-users__action-btn--dropdown"
              onClick={(e) => handleDropdownToggle(e, row.id)}
              aria-label="More actions"
              title="More"
            >
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-users__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Details
                </button>
                <button role="menuitem" onClick={() => handleEdit(row)}>
                  <Edit size={14} /> Edit
                </button>
                {row.role === 'farmer' && !row.verified && (
                  <button role="menuitem" onClick={() => handleVerify(row)}>
                    <Shield size={14} /> Verify Farmer
                  </button>
                )}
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
                <button role="menuitem" className="admin-users__dropdown-item--danger" onClick={() => handleDelete(row)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ], []);

  const [dropdownOpen, setDropdownOpen] = useState(null);

  const handleDropdownToggle = (e, id) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleFilterChange = (newValues) => {
    setFilterValues(newValues);
  };

  const handleClearFilters = () => {
    setFilterValues({
      role: '',
      status: '',
      dateRange: { start: '', end: '' },
    });
    setSearchQuery('');
  };

  const handleApplyFilters = () => {
    setFilters({ ...filterValues });
    setShowFilters(false);
  };

  const handleView = (row) => {
    alert(`View user: ${row.name} (${row.email})`);
  };

  const handleEdit = (row) => {
    setEditingUser(row);
    setEditForm({
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      status: row.status,
    });
    setShowAddModal(false);
  };

  const handleSaveUser = () => {
    if (!validateForm()) return;

    if (editingUser) {
      alert(`Updated user: ${editForm.name}`);
    } else {
      alert(`Created user: ${editForm.name}`);
    }
    setEditingUser(null);
    setShowAddModal(false);
    resetForm();
  };

  const handleVerify = (row) => {
    if (confirm(`Verify farmer ${row.name}?`)) {
      alert(`Farmer ${row.name} verified successfully!`);
    }
  };

  const handleSuspend = (row) => {
    if (confirm(`Suspend user ${row.name}?`)) {
      alert(`User ${row.name} suspended!`);
    }
  };

  const handleActivate = (row) => {
    if (confirm(`Activate user ${row.name}?`)) {
      alert(`User ${row.name} activated!`);
    }
  };

  const handleDelete = (row) => {
    if (confirm(`Delete user ${row.name}? This action cannot be undone.`)) {
      alert(`User ${row.name} deleted!`);
    }
  };

  const handleSelectionChange = (selected) => {
    setSelectedRows(selected);
  };

  const handleBulkAction = (action) => {
    if (selectedRows.length === 0) return;
    const names = selectedRows.map(r => r.name).join(', ');
    if (confirm(`${action} ${selectedRows.length} selected users: ${names}?`)) {
      alert(`${action} completed for ${selectedRows.length} users`);
      setSelectedRows([]);
    }
  };

  // Filter configuration for AdminFilters
  const filterConfig = useMemo(() => [
    {
      key: 'role',
      label: 'Role',
      type: 'select',
      options: [
        { value: 'customer', label: 'Customer' },
        { value: 'farmer', label: 'Farmer' },
        { value: 'bulk', label: 'Bulk Buyer' },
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
      key: 'dateRange',
      label: 'Joined Date',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], []);

  return (
    <div className="admin-users">
      <div className="admin-users__header">
        <div>
          <h1 className="admin-users__title">Manage Users</h1>
          <p className="admin-users__subtitle">View, manage, and moderate all platform users</p>
        </div>
        <button className="admin-users__btn admin-users__btn--primary" onClick={() => { setEditingUser(null); setShowAddModal(true); resetForm(); }}>
          <UserPlus size={18} />
          <span>Add User</span>
        </button>
      </div>

      <div className="admin-users__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by name, email, phone..."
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
        data={filteredUsers}
        keyField="id"
        selectable={true}
        onSelectionChange={handleSelectionChange}
        selectedRows={selectedRows}
        pagination={{ pageSize: 10, pageSizeOptions: [10, 25, 50, 100] }}
        hoverable={true}
        striped={true}
        emptyMessage="No users found matching your criteria"
        loading={false}
      />

      {selectedRows.length > 0 && (
        <div className="admin-users__bulk-actions">
          <span>{selectedRows.length} users selected</span>
          <div className="admin-users__bulk-buttons">
            <button className="admin-users__bulk-btn" onClick={() => handleBulkAction('Suspend')}>
              Suspend
            </button>
            <button className="admin-users__bulk-btn" onClick={() => handleBulkAction('Activate')}>
              Activate
            </button>
            <button className="admin-users__bulk-btn admin-users__bulk-btn--danger" onClick={() => handleBulkAction('Delete')}>
              Delete
            </button>
            <button className="admin-users__bulk-btn" onClick={() => handleBulkAction('Export')}>
              Export
            </button>
          </div>
        </div>
      )}

      {(editingUser || showAddModal) && (
        <div className="admin-users__modal-overlay" onClick={() => { setEditingUser(null); setShowAddModal(false); resetForm(); }}>
          <div className="admin-users__modal" onClick={e => e.stopPropagation()}>
            <div className="admin-users__modal-header">
              <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
              <button className="admin-users__modal-close" onClick={() => { setEditingUser(null); setShowAddModal(false); resetForm(); }} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="admin-users__modal-body">
              <form>
                <div className="admin-users__form-group">
                  <label htmlFor="userName">Full Name <span className="required">*</span></label>
                  <input
                    type="text"
                    id="userName"
                    value={editForm.name}
                    onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                    aria-invalid={!!formErrors.name}
                    aria-describedby={formErrors.name ? 'nameError' : undefined}
                  />
                  {formErrors.name && (
                    <ErrorMessage type="error" message={formErrors.name} id="nameError" />
                  )}
                </div>

                <div className="admin-users__form-row">
                  <div className="admin-users__form-group">
                    <label htmlFor="userEmail">Email <span className="required">*</span></label>
                    <input
                      type="email"
                      id="userEmail"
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

                  <div className="admin-users__form-group">
                    <label htmlFor="userPhone">Phone <span className="required">*</span></label>
                    <input
                      type="tel"
                      id="userPhone"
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
                </div>

                <div className="admin-users__form-row">
                  <div className="admin-users__form-group">
                    <label htmlFor="userRole">Role <span className="required">*</span></label>
                    <select
                      id="userRole"
                      value={editForm.role}
                      onChange={e => setEditForm(prev => ({ ...prev, role: e.target.value }))}
                      aria-invalid={!!formErrors.role}
                      aria-describedby={formErrors.role ? 'roleError' : undefined}
                    >
                      <option value="customer">Customer</option>
                      <option value="farmer">Farmer</option>
                      <option value="bulk">Bulk Buyer</option>
                    </select>
                    {formErrors.role && (
                      <ErrorMessage type="error" message={formErrors.role} id="roleError" />
                    )}
                  </div>

                  <div className="admin-users__form-group">
                    <label htmlFor="userStatus">Status <span className="required">*</span></label>
                    <select
                      id="userStatus"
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
            <div className="admin-users__modal-footer">
              <button className="admin-users__btn admin-users__btn--secondary" onClick={() => { setEditingUser(null); setShowAddModal(false); resetForm(); }}>
                Cancel
              </button>
              <button className="admin-users__btn admin-users__btn--primary" onClick={handleSaveUser}>
                <Save size={16} />
                {editingUser ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;