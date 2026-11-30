import { useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BellOff,
  Mail,
  Send,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Shield,
  User,
  Package,
  Truck,
  DollarSign,
  Star,
  MessageSquare,
  Cog,
  Globe,
  Phone,
  Inbox,
  Archive,
  Flag,
  RefreshCw,
  ArrowUpRight,
  Download,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useAdminNotifications } from '../../../context/AdminContext';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired } from '../../../utils/validation';
import { ErrorMessage } from '../../common/ErrorMessage';
import './AdminNotifications.css';

function AdminNotifications() {
  const { user } = useAuth();
  const { notifications, markAsRead, markAllAsRead, deleteNotification, addNotification } = useAdminNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    type: '',
    status: '',
    priority: '',
    dateRange: { start: '', end: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeForm, setComposeForm] = useState({
    type: 'announcement',
    priority: 'normal',
    title: '',
    message: '',
    targetAudience: 'all',
    targetUsers: '',
    sendEmail: false,
    sendPush: true,
    scheduleAt: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(composeForm.title)) {
      newErrors.title = 'Title is required';
    }

    if (!validateRequired(composeForm.message)) {
      newErrors.message = 'Message is required';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setComposeForm({
      type: 'announcement',
      priority: 'normal',
      title: '',
      message: '',
      targetAudience: 'all',
      targetUsers: '',
      sendEmail: false,
      sendPush: true,
      scheduleAt: '',
    });
    setFormErrors({});
  };

  // Combine context notifications with mock data
  const allNotifications = useMemo(() => {
    const mockNotifications = [
      {
        id: 'notif-001',
        type: 'system',
        priority: 'high',
        title: 'New Farmer Registration',
        message: 'Sunrise Organics has submitted a new farmer registration request requiring verification.',
        read: false,
        archived: false,
        flagged: false,
        createdAt: '2024-12-28T10:30:00',
        readAt: null,
        relatedEntity: { type: 'farmer', id: 3, name: 'Sunrise Organics' },
        actionUrl: '/admin/farmers/3',
        actionLabel: 'Review',
      },
      {
        id: 'notif-002',
        type: 'order',
        priority: 'normal',
        title: 'New Bulk Order Received',
        message: 'Wholesale Mart placed a bulk order worth ₹30,888 for tomatoes, wheat flour, and basmati rice.',
        read: false,
        archived: false,
        flagged: false,
        createdAt: '2024-12-28T09:15:00',
        readAt: null,
        relatedEntity: { type: 'order', id: 'ORD-2024-001236', name: 'ORD-2024-001236' },
        actionUrl: '/admin/orders/ORD-2024-001236',
        actionLabel: 'View Order',
      },
      {
        id: 'notif-003',
        type: 'payment',
        priority: 'high',
        title: 'Payment Failed - Order ORD-2024-001237',
        message: 'COD payment verification pending for order from Neha Gupta. Customer contacted support.',
        read: true,
        archived: false,
        flagged: true,
        createdAt: '2024-12-28T11:45:00',
        readAt: '2024-12-28T12:00:00',
        relatedEntity: { type: 'order', id: 'ORD-2024-001237', name: 'ORD-2024-001237' },
        actionUrl: '/admin/orders/ORD-2024-001237',
        actionLabel: 'Verify Payment',
      },
      {
        id: 'notif-004',
        type: 'review',
        priority: 'normal',
        title: 'Product Review Flagged',
        message: 'Review for Basmati Rice (5kg) by Rahul Mehta has been flagged with 5 reports. Requires moderation.',
        read: false,
        archived: false,
        flagged: true,
        createdAt: '2024-12-26T15:30:00',
        readAt: null,
        relatedEntity: { type: 'review', id: 6, name: 'Basmati Rice (5kg)' },
        actionUrl: '/admin/reviews?tab=product',
        actionLabel: 'Moderate',
      },
      {
        id: 'notif-005',
        type: 'system',
        priority: 'low',
        title: 'Daily Backup Completed',
        message: 'Automated database backup completed successfully at 02:00 AM. Size: 2.3 GB.',
        read: true,
        archived: true,
        flagged: false,
        createdAt: '2024-12-28T02:00:00',
        readAt: '2024-12-28T08:00:00',
        relatedEntity: null,
        actionUrl: null,
        actionLabel: null,
      },
      {
        id: 'notif-006',
        type: 'user',
        priority: 'normal',
        title: 'Customer Support Ticket',
        message: 'Deepak Singh reported delivery partner behavior issue. Assigned to Support Team.',
        read: true,
        archived: false,
        flagged: false,
        createdAt: '2024-12-26T14:00:00',
        readAt: '2024-12-26T15:30:00',
        relatedEntity: { type: 'feedback', id: 202, name: 'Delivery partner behavior' },
        actionUrl: '/admin/reviews?tab=feedback',
        actionLabel: 'View Ticket',
      },
      {
        id: 'notif-007',
        type: 'product',
        priority: 'normal',
        title: 'Low Stock Alert',
        message: 'Desi Ghee (500ml) by Divine Dairy has only 8 units remaining. Reorder recommended.',
        read: false,
        archived: false,
        flagged: false,
        createdAt: '2024-12-27T16:20:00',
        readAt: null,
        relatedEntity: { type: 'product', id: 8, name: 'Desi Ghee (500ml)' },
        actionUrl: '/admin/products/8',
        actionLabel: 'Restock',
      },
      {
        id: 'notif-008',
        type: 'announcement',
        priority: 'high',
        title: 'Platform Maintenance Scheduled',
        message: 'Scheduled maintenance on 2024-12-30 from 02:00-04:00 AM IST. Platform will be unavailable.',
        read: true,
        archived: false,
        flagged: false,
        createdAt: '2024-12-25T18:00:00',
        readAt: '2024-12-25T19:30:00',
        relatedEntity: null,
        actionUrl: '/admin/settings',
        actionLabel: 'Settings',
      },
      {
        id: 'notif-009',
        type: 'order',
        priority: 'normal',
        title: 'Order Cancelled',
        message: 'Order ORD-2024-001238 cancelled by customer Deepak Singh. Reason: Changed mind. Refund initiated.',
        read: true,
        archived: false,
        flagged: false,
        createdAt: '2024-12-21T10:00:00',
        readAt: '2024-12-21T10:05:00',
        relatedEntity: { type: 'order', id: 'ORD-2024-001238', name: 'ORD-2024-001238' },
        actionUrl: '/admin/orders/ORD-2024-001238',
        actionLabel: 'View Details',
      },
      {
        id: 'notif-010',
        type: 'system',
        priority: 'low',
        title: 'New Feature Deployed',
        message: 'Farmer analytics dashboard v2.1 deployed with enhanced charts and export functionality.',
        read: true,
        archived: true,
        flagged: false,
        createdAt: '2024-12-20T14:00:00',
        readAt: '2024-12-20T15:00:00',
        relatedEntity: null,
        actionUrl: '/admin/analytics',
        actionLabel: 'View Analytics',
      },
    ];

    // Combine context notifications (which are user-facing) with admin mock notifications
    const contextNotifs = (notifications || []).map(n => ({
      ...n,
      type: n.type || 'system',
      priority: n.priority || 'normal',
      actionUrl: n.actionUrl || null,
      actionLabel: n.actionLabel || null,
      relatedEntity: n.relatedEntity || null,
      archived: n.archived || false,
      flagged: n.flagged || false,
    }));

    return [...mockNotifications, ...contextNotifs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return allNotifications.filter((notif) => {
      const matchesSearch = !searchQuery ||
        notif.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notif.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (notif.relatedEntity && notif.relatedEntity.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = !filters.type || notif.type === filters.type;
      const matchesStatus = !filters.status || (filters.status === 'unread' ? !notif.read : notif.read);
      const matchesPriority = !filters.priority || notif.priority === filters.priority;
      const matchesArchived = filters.archived !== undefined ? notif.archived === filters.archived : true;

      return matchesSearch && matchesType && matchesStatus && matchesPriority && matchesArchived;
    });
  }, [allNotifications, searchQuery, filters]);

  const columns = useMemo(() => [
    {
      key: 'selection',
      label: '',
      width: '50px',
      align: 'center',
      render: (_, row) => (
        <input
          type="checkbox"
          checked={selectedRows.some(s => s.id === row.id)}
          onChange={(e) => handleRowSelect(e, row)}
          aria-label="Select notification"
        />
      ),
    },
    {
      key: 'status',
      label: '',
      width: '50px',
      align: 'center',
      render: (_, row) => (
        <div className="admin-notifications__status-icons">
          {!row.read && <span className="admin-notifications__unread-dot" title="Unread" />}
          {row.flagged && <Flag size={14} fill="#f59e0b" className="admin-notifications__flagged" title="Flagged" />}
          {row.archived && <Archive size={14} className="admin-notifications__archived" title="Archived" />}
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      width: '120px',
      align: 'center',
      render: (_, row) => (
        <span className={`admin-notifications__type-badge admin-notifications__type-badge--${row.type}`}>
          {getTypeIcon(row.type)}
          {row.type.charAt(0).toUpperCase() + row.type.slice(1)}
        </span>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      width: '100px',
      align: 'center',
      render: (_, row) => (
        <span className={`admin-notifications__priority-badge admin-notifications__priority-badge--${row.priority}`}>
          {row.priority === 'high' && <AlertTriangle size={12} />}
          {row.priority === 'normal' && <Bell size={12} />}
          {row.priority === 'low' && <BellOff size={12} />}
          {row.priority.charAt(0).toUpperCase() + row.priority.slice(1)}
        </span>
      ),
    },
    {
      key: 'content',
      label: 'Notification',
      render: (_, row) => (
        <div className="admin-notifications__content">
          <div className="admin-notifications__title">{row.title}</div>
          <div className="admin-notifications__message">{row.message}</div>
          {row.relatedEntity && (
            <div className="admin-notifications__entity">
              <span className="admin-notifications__entity-type">{row.relatedEntity.type}</span>
              <span className="admin-notifications__entity-name">{row.relatedEntity.name}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      width: '160px',
      render: (_, row) => (
        <div className="admin-notifications__dates">
          <div className={row.read ? '' : 'admin-notifications__date--unread'}>
            {formatDateTime(row.createdAt)}
          </div>
          {row.readAt && (
            <div className="admin-notifications__read-time">
              Read: {formatDateTime(row.readAt)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '140px',
      render: (_, row) => (
        <div className="admin-notifications__actions">
          {!row.read && (
            <button
              className="admin-notifications__action-btn admin-notifications__action-btn--primary"
              onClick={() => handleMarkRead(row)}
              aria-label="Mark as read"
              title="Mark as read"
            >
              <CheckCircle size={16} />
            </button>
          )}
          {row.read && (
            <button
              className="admin-notifications__action-btn"
              onClick={() => handleMarkUnread(row)}
              aria-label="Mark as unread"
              title="Mark as unread"
            >
              <Clock size={16} />
            </button>
          )}
          {!row.flagged && (
            <button
              className="admin-notifications__action-btn"
              onClick={() => handleFlag(row)}
              aria-label="Flag"
              title="Flag"
            >
              <Flag size={16} />
            </button>
          )}
          {row.flagged && (
            <button
              className="admin-notifications__action-btn"
              onClick={() => handleUnflag(row)}
              aria-label="Unflag"
              title="Unflag"
            >
              <Flag size={16} fill="#4ade80" />
            </button>
          )}
          {!row.archived && (
            <button
              className="admin-notifications__action-btn"
              onClick={() => handleArchive(row)}
              aria-label="Archive"
              title="Archive"
            >
              <Archive size={16} />
            </button>
          )}
          {row.archived && (
            <button
              className="admin-notifications__action-btn"
              onClick={() => handleUnarchive(row)}
              aria-label="Unarchive"
              title="Unarchive"
            >
              <Inbox size={16} />
            </button>
          )}
          <div className="admin-notifications__dropdown">
            <button className="admin-notifications__action-btn admin-notifications__action-btn--dropdown" onClick={(e) => handleDropdownToggle(e, row.id)} aria-label="More" title="More">
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-notifications__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Details
                </button>
                {row.actionUrl && (
                  <button role="menuitem" onClick={() => handleAction(row)}>
                    <ArrowUpRight size={14} /> {row.actionLabel}
                  </button>
                )}
                <hr />
                {!row.read && (
                  <button role="menuitem" onClick={() => handleMarkRead(row)}>
                    <CheckCircle size={14} /> Mark as Read
                  </button>
                )}
                {row.read && (
                  <button role="menuitem" onClick={() => handleMarkUnread(row)}>
                    <Clock size={14} /> Mark as Unread
                  </button>
                )}
                {!row.flagged && (
                  <button role="menuitem" onClick={() => handleFlag(row)}>
                    <Flag size={14} /> Flag
                  </button>
                )}
                {row.flagged && (
                  <button role="menuitem" onClick={() => handleUnflag(row)}>
                    <Flag size={14} /> Unflag
                  </button>
                )}
                {!row.archived && (
                  <button role="menuitem" onClick={() => handleArchive(row)}>
                    <Archive size={14} /> Archive
                  </button>
                )}
                {row.archived && (
                  <button role="menuitem" onClick={() => handleUnarchive(row)}>
                    <Inbox size={14} /> Unarchive
                  </button>
                )}
                <hr />
                <button role="menuitem" className="admin-notifications__dropdown-item--danger" onClick={() => handleDelete(row)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ], [selectedRows]);

  const handleDropdownToggle = (e, id) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const handleRowSelect = (e, row) => {
    e.stopPropagation();
    setSelectedRows(prev => {
      if (e.target.checked) {
        return [...prev, row];
      }
      return prev.filter(r => r.id !== row.id);
    });
  };

  const handleSelectAll = () => {
    if (selectedRows.length === filteredNotifications.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredNotifications);
    }
  };

  const handleSearch = (query) => setSearchQuery(query);

  const handleFilterChange = (newValues) => setFilterValues(newValues);

  const handleClearFilters = () => {
    setFilterValues({
      type: '',
      status: '',
      priority: '',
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
    const confirmMsg = `${action} ${selectedRows.length} selected notifications?`;
    if (confirm(confirmMsg)) {
      selectedRows.forEach(row => {
        switch (action) {
          case 'Mark Read':
            markAsRead(row.id);
            break;
          case 'Mark Unread':
            // Would need markAsUnread in context
            break;
          case 'Archive':
            // Would need archive in context
            break;
          case 'Delete':
            deleteNotification(row.id);
            break;
          case 'Flag':
            // Would need flag in context
            break;
        }
      });
      alert(`${action} completed for ${selectedRows.length} notifications`);
      setSelectedRows([]);
    }
  };

  const handleMarkRead = (row) => {
    markAsRead(row.id);
  };

  const handleMarkUnread = (row) => {
    // Would need markAsUnread in context
    alert(`Mark as unread: ${row.title}`);
  };

  const handleFlag = (row) => {
    // Would need flag in context
    alert(`Flagged: ${row.title}`);
  };

  const handleUnflag = (row) => {
    alert(`Unflagged: ${row.title}`);
  };

  const handleArchive = (row) => {
    alert(`Archived: ${row.title}`);
  };

  const handleUnarchive = (row) => {
    alert(`Unarchived: ${row.title}`);
  };

  const handleDelete = (row) => {
    if (confirm(`Delete notification "${row.title}"?`)) {
      deleteNotification(row.id);
      alert('Notification deleted');
    }
  };

  const handleView = (row) => {
    alert(`View notification: ${row.title}\n\n${row.message}\n\nType: ${row.type}\nPriority: ${row.priority}\nCreated: ${formatDateTime(row.createdAt)}`);
  };

  const handleAction = (row) => {
    alert(`Navigate to: ${row.actionUrl}`);
  };

  const handleMarkAllRead = () => {
    if (confirm('Mark all unread notifications as read?')) {
      markAllAsRead();
      alert('All notifications marked as read');
    }
  };

  const handleComposeSubmit = () => {
    if (!validateForm()) return;

    addNotification({
      type: composeForm.type,
      priority: composeForm.priority,
      title: composeForm.title,
      message: composeForm.message,
      read: false,
      archived: false,
      flagged: false,
      createdAt: new Date().toISOString(),
      targetAudience: composeForm.targetAudience,
    });
    alert('Notification sent successfully!');
    setShowComposeModal(false);
    resetForm();
  };

  const filterConfig = useMemo(() => [
    {
      key: 'type',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'system', label: 'System' },
        { value: 'order', label: 'Order' },
        { value: 'payment', label: 'Payment' },
        { value: 'review', label: 'Review' },
        { value: 'product', label: 'Product' },
        { value: 'user', label: 'User' },
        { value: 'announcement', label: 'Announcement' },
      ],
      width: '160px',
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'unread', label: 'Unread' },
        { value: 'read', label: 'Read' },
      ],
      width: '140px',
    },
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: [
        { value: 'high', label: 'High' },
        { value: 'normal', label: 'Normal' },
        { value: 'low', label: 'Low' },
      ],
      width: '140px',
    },
    {
      key: 'dateRange',
      label: 'Date Range',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], []);

  // Stats
  const stats = useMemo(() => ({
    total: allNotifications.length,
    unread: allNotifications.filter(n => !n.read).length,
    read: allNotifications.filter(n => n.read).length,
    flagged: allNotifications.filter(n => n.flagged).length,
    archived: allNotifications.filter(n => n.archived).length,
    highPriority: allNotifications.filter(n => n.priority === 'high' && !n.read).length,
  }), [allNotifications]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'system': return <Cog size={12} />;
      case 'order': return <Package size={12} />;
      case 'payment': return <DollarSign size={12} />;
      case 'review': return <Star size={12} />;
      case 'product': return <Package size={12} />;
      case 'user': return <User size={12} />;
      case 'announcement': return <Globe size={12} />;
      default: return <Bell size={12} />;
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="admin-notifications">
      <div className="admin-notifications__header">
        <div>
          <h1 className="admin-notifications__title">Notifications</h1>
          <p className="admin-notifications__subtitle">Admin notification center - system alerts, orders, payments, and more</p>
        </div>
        <div className="admin-notifications__header-actions">
          <button className="admin-notifications__btn admin-notifications__btn--secondary" onClick={handleMarkAllRead} disabled={stats.unread === 0}>
            <CheckCircle size={18} />
            <span>Mark All Read</span>
          </button>
          <button className="admin-notifications__btn admin-notifications__btn--primary" onClick={() => setShowComposeModal(true)}>
            <Send size={18} />
            <span>Send Notification</span>
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="admin-notifications__stats-bar">
        <div className="admin-notifications__stat-item admin-notifications__stat-item--total">
          <span className="admin-notifications__stat-value">{stats.total}</span>
          <span className="admin-notifications__stat-label">Total</span>
        </div>
        <div className="admin-notifications__stat-item admin-notifications__stat-item--unread">
          <span className="admin-notifications__stat-value">{stats.unread}</span>
          <span className="admin-notifications__stat-label">Unread</span>
        </div>
        <div className="admin-notifications__stat-item admin-notifications__stat-item--read">
          <span className="admin-notifications__stat-value">{stats.read}</span>
          <span className="admin-notifications__stat-label">Read</span>
        </div>
        <div className="admin-notifications__stat-item admin-notifications__stat-item--flagged">
          <span className="admin-notifications__stat-value">{stats.flagged}</span>
          <span className="admin-notifications__stat-label">Flagged</span>
        </div>
        <div className="admin-notifications__stat-item admin-notifications__stat-item--archived">
          <span className="admin-notifications__stat-value">{stats.archived}</span>
          <span className="admin-notifications__stat-label">Archived</span>
        </div>
        <div className="admin-notifications__stat-item admin-notifications__stat-item--high">
          <span className="admin-notifications__stat-value">{stats.highPriority}</span>
          <span className="admin-notifications__stat-label">High Priority</span>
        </div>
      </div>

      <div className="admin-notifications__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by title, message, entity..."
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

      <div className="admin-notifications__table-wrapper">
        <table className="admin-notifications__table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={{ width: col.width, textAlign: col.align || 'left' }}>
                  {col.key === 'selection' && (
                    <input
                      type="checkbox"
                      checked={selectedRows.length === filteredNotifications.length && filteredNotifications.length > 0}
                      indeterminate={selectedRows.length > 0 && selectedRows.length < filteredNotifications.length}
                      onChange={handleSelectAll}
                      aria-label="Select all"
                    />
                  )}
                  {col.key !== 'selection' && col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredNotifications.map((row, rowIndex) => (
              <tr key={row.id} className={`${!row.read ? 'admin-notifications__row--unread' : ''} ${row.flagged ? 'admin-notifications__row--flagged' : ''} ${row.archived ? 'admin-notifications__row--archived' : ''}`}>
                {columns.map((col) => (
                  <td key={col.key} style={{ textAlign: col.align || 'left' }}>
                    {col.render(row, rowIndex)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {filteredNotifications.length === 0 && (
          <div className="admin-notifications__empty">
            <BellOff size={48} />
            <h3>No notifications found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {selectedRows.length > 0 && (
        <div className="admin-notifications__bulk-actions">
          <span>{selectedRows.length} notifications selected</span>
          <div className="admin-notifications__bulk-buttons">
            <button className="admin-notifications__bulk-btn" onClick={() => handleBulkAction('Mark Read')}>
              <CheckCircle size={14} /> Mark Read
            </button>
            <button className="admin-notifications__bulk-btn" onClick={() => handleBulkAction('Mark Unread')}>
              <Clock size={14} /> Mark Unread
            </button>
            <button className="admin-notifications__bulk-btn" onClick={() => handleBulkAction('Archive')}>
              <Archive size={14} /> Archive
            </button>
            <button className="admin-notifications__bulk-btn" onClick={() => handleBulkAction('Flag')}>
              <Flag size={14} /> Flag
            </button>
            <button className="admin-notifications__bulk-btn admin-notifications__bulk-btn--danger" onClick={() => handleBulkAction('Delete')}>
              <Trash2 size={14} /> Delete
            </button>
            <button className="admin-notifications__bulk-btn" onClick={() => handleBulkAction('Export')}>
              <Download size={14} /> Export
            </button>
          </div>
        </div>
      )}

      {/* Compose Modal */}
      {showComposeModal && (
        <div className="admin-notifications__modal-overlay" onClick={() => setShowComposeModal(false)}>
          <div className="admin-notifications__modal admin-notifications__modal--wide" onClick={(e) => e.stopPropagation()}>
            <div className="admin-notifications__modal-header">
              <h3>Send Notification</h3>
              <button className="admin-notifications__modal-close" onClick={() => setShowComposeModal(false)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="admin-notifications__modal-body">
              <div className="admin-notifications__form-row">
                <div className="admin-notifications__form-group">
                  <label htmlFor="notif-type">Type *</label>
                  <select
                    id="notif-type"
                    value={composeForm.type}
                    onChange={(e) => setComposeForm({ ...composeForm, type: e.target.value })}
                  >
                    <option value="announcement">Announcement</option>
                    <option value="system">System Alert</option>
                    <option value="order">Order Update</option>
                    <option value="payment">Payment Alert</option>
                    <option value="product">Product Alert</option>
                  </select>
                </div>
                <div className="admin-notifications__form-group">
                  <label htmlFor="notif-priority">Priority *</label>
                  <select
                    id="notif-priority"
                    value={composeForm.priority}
                    onChange={(e) => setComposeForm({ ...composeForm, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="admin-notifications__form-group">
                <label htmlFor="notif-title">Title *</label>
                <input
                  id="notif-title"
                  type="text"
                  value={composeForm.title}
                  onChange={(e) => {
                    setComposeForm({ ...composeForm, title: e.target.value });
                    if (formErrors.title) setFormErrors(prev => ({ ...prev, title: '' }));
                  }}
                  placeholder="Notification title"
                  required
                  aria-describedby={formErrors.title ? 'notif-title-error' : undefined}
                />
                {formErrors.title && <ErrorMessage message={formErrors.title} type="error" />}
              </div>
              <div className="admin-notifications__form-group">
                <label htmlFor="notif-message">Message *</label>
                <textarea
                  id="notif-message"
                  value={composeForm.message}
                  onChange={(e) => {
                    setComposeForm({ ...composeForm, message: e.target.value });
                    if (formErrors.message) setFormErrors(prev => ({ ...prev, message: '' }));
                  }}
                  placeholder="Notification message"
                  rows={4}
                  required
                  aria-describedby={formErrors.message ? 'notif-message-error' : undefined}
                />
                {formErrors.message && <ErrorMessage message={formErrors.message} type="error" />}
              </div>
              <div className="admin-notifications__form-group">
                <label htmlFor="notif-audience">Target Audience</label>
                <select
                  id="notif-audience"
                  value={composeForm.targetAudience}
                  onChange={(e) => setComposeForm({ ...composeForm, targetAudience: e.target.value })}
                >
                  <option value="all">All Users</option>
                  <option value="farmers">Farmers Only</option>
                  <option value="customers">Customers Only</option>
                  <option value="bulk">Bulk Buyers Only</option>
                  <option value="admins">Admins Only</option>
                  <option value="specific">Specific Users</option>
                </select>
              </div>
              {composeForm.targetAudience === 'specific' && (
                <div className="admin-notifications__form-group">
                  <label htmlFor="notif-users">User IDs (comma-separated)</label>
                  <input
                    id="notif-users"
                    type="text"
                    value={composeForm.targetUsers}
                    onChange={(e) => setComposeForm({ ...composeForm, targetUsers: e.target.value })}
                    placeholder="e.g., user-001, user-002, user-003"
                  />
                </div>
              )}
              <div className="admin-notifications__form-row">
                <div className="admin-notifications__form-group admin-notifications__form-group--checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={composeForm.sendEmail}
                      onChange={(e) => setComposeForm({ ...composeForm, sendEmail: e.target.checked })}
                    />
                    <span>Send Email</span>
                  </label>
                </div>
                <div className="admin-notifications__form-group admin-notifications__form-group--checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={composeForm.sendPush}
                      onChange={(e) => setComposeForm({ ...composeForm, sendPush: e.target.checked })}
                    />
                    <span>Send Push Notification</span>
                  </label>
                </div>
              </div>
              <div className="admin-notifications__form-group">
                <label htmlFor="notif-schedule">Schedule For (Optional)</label>
                <input
                  id="notif-schedule"
                  type="datetime-local"
                  value={composeForm.scheduleAt}
                  onChange={(e) => setComposeForm({ ...composeForm, scheduleAt: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-notifications__modal-footer">
              <button className="admin-notifications__btn admin-notifications__btn--secondary" onClick={() => setShowComposeModal(false)}>
                Cancel
              </button>
              <button className="admin-notifications__btn admin-notifications__btn--primary" onClick={handleComposeSubmit}>
                <Send size={16} /> Send Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminNotifications;