import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Bell,
  BellOff,
  Filter,
  X,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Archive,
  Mail,
  Truck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Package,
  User,
  Settings,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  MoreVertical,
  Star,
  StarOff,
} from 'lucide-react';
import { useLogistics } from '../../../context/LogisticsContext';
import './LogisticsNotifications.css';

const NOTIFICATION_TYPES = {
  shipment_created: { icon: Package, label: 'Shipment Created', color: 'var(--color-primary)', bg: 'rgba(34, 197, 94, 0.1)' },
  shipment_assigned: { icon: Truck, label: 'Partner Assigned', color: 'var(--color-info)', bg: 'rgba(59, 130, 246, 0.1)' },
  shipment_picked_up: { icon: Package, label: 'Picked Up', color: 'var(--color-purple)', bg: 'rgba(139, 92, 246, 0.1)' },
  shipment_in_transit: { icon: Truck, label: 'In Transit', color: 'var(--color-secondary)', bg: 'rgba(6, 182, 212, 0.1)' },
  shipment_out_for_delivery: { icon: Truck, label: 'Out for Delivery', color: 'var(--color-warning)', bg: 'rgba(249, 115, 22, 0.1)' },
  shipment_delivered: { icon: CheckCircle2, label: 'Delivered', color: 'var(--color-success)', bg: 'rgba(16, 185, 129, 0.1)' },
  shipment_cancelled: { icon: XCircle, label: 'Cancelled', color: 'var(--color-error)', bg: 'rgba(239, 68, 68, 0.1)' },
  shipment_failed: { icon: AlertTriangle, label: 'Delivery Failed', color: 'var(--color-error)', bg: 'rgba(239, 68, 68, 0.1)' },
  shipment_returned: { icon: Archive, label: 'Returned', color: 'var(--color-pink)', bg: 'rgba(236, 72, 153, 0.1)' },
  partner_created: { icon: User, label: 'New Partner', color: 'var(--color-primary)', bg: 'rgba(34, 197, 94, 0.1)' },
  partner_updated: { icon: Settings, label: 'Partner Updated', color: 'var(--color-info)', bg: 'rgba(59, 130, 246, 0.1)' },
  partner_deactivated: { icon: User, label: 'Partner Deactivated', color: 'var(--color-warning)', bg: 'rgba(249, 115, 22, 0.1)' },
  system_alert: { icon: AlertTriangle, label: 'System Alert', color: 'var(--color-error)', bg: 'rgba(239, 68, 68, 0.1)' },
  payment_received: { icon: Star, label: 'Payment Received', color: 'var(--color-success)', bg: 'rgba(16, 185, 129, 0.1)' },
  review_received: { icon: Star, label: 'Review Received', color: 'var(--color-warning)', bg: 'rgba(249, 115, 22, 0.1)' },
};

const PRIORITY_STYLES = {
  low: { label: 'Low', class: 'logistics-notifications__priority--low' },
  normal: { label: 'Normal', class: 'logistics-notifications__priority--normal' },
  high: { label: 'High', class: 'logistics-notifications__priority--high' },
  urgent: { label: 'Urgent', class: 'logistics-notifications__priority--urgent' },
};

function LogisticsNotifications() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    archiveNotification,
    getUnreadCount,
    filterNotifications,
  } = useLogistics();

  const [filter, setFilter] = useState('all'); // all, unread, read, starred, archived
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('7d');
  const [sortOrder, setSortOrder] = useState('newest'); // newest, oldest
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [expandedId, setExpandedId] = useState(null);

  const unreadCount = getUnreadCount();

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    let result = [...notifications];

    // Filter by read status
    if (filter === 'unread') {
      result = result.filter(n => !n.read);
    } else if (filter === 'read') {
      result = result.filter(n => n.read);
    } else if (filter === 'starred') {
      result = result.filter(n => n.starred);
    } else if (filter === 'archived') {
      result = result.filter(n => n.archived);
    }

    // Filter by type
    if (typeFilter !== 'all') {
      result = result.filter(n => n.type === typeFilter);
    }

    // Filter by priority
    if (priorityFilter !== 'all') {
      result = result.filter(n => n.priority === priorityFilter);
    }

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(n =>
        n.title.toLowerCase().includes(query) ||
        n.message.toLowerCase().includes(query) ||
        n.trackingNumber?.toLowerCase().includes(query) ||
        n.orderId?.toLowerCase().includes(query)
      );
    }

    // Date range
    const now = new Date();
    const rangeMs = {
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      '90d': 90 * 24 * 60 * 60 * 1000,
    };
    if (dateRange !== 'all' && rangeMs[dateRange]) {
      const cutoff = new Date(now.getTime() - rangeMs[dateRange]);
      result = result.filter(n => new Date(n.createdAt) >= cutoff);
    }

    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [notifications, filter, typeFilter, priorityFilter, searchQuery, dateRange, sortOrder]);

  // Get unique types for filter dropdown
  const availableTypes = useMemo(() => {
    const types = new Set(notifications.map(n => n.type));
    return Array.from(types).sort();
  }, [notifications]);

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(new Set(filteredNotifications.map(n => n.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id, checked) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleBulkMarkRead = () => {
    selectedIds.forEach(id => markNotificationRead(id));
    setSelectedIds(new Set());
  };

  const handleBulkArchive = () => {
    selectedIds.forEach(id => archiveNotification(id));
    setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedIds.size} notifications?`)) {
      selectedIds.forEach(id => deleteNotification(id));
      setSelectedIds(new Set());
    }
  };

  const handleToggleStar = (id, e) => {
    e.stopPropagation();
    // Would need a toggleStar action in context
    console.log('Toggle star for', id);
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTypeInfo = (type) => {
    return NOTIFICATION_TYPES[type] || { icon: Bell, label: type, color: 'var(--color-text)', bg: 'var(--color-surface)' };
  };

  return (
    <div className="logistics-notifications">
      {/* Header */}
      <div className="logistics-notifications__header">
        <div className="logistics-notifications__header-left">
          <h1 className="logistics-notifications__title">Notifications</h1>
          <p className="logistics-notifications__subtitle">
            {unreadCount} unread of {notifications.length} total notifications
          </p>
        </div>
        <div className="logistics-notifications__header-right">
          <button
            className={`logistics-notifications__filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Toggle filters"
          >
            <Filter size={20} />
            <span>Filters</span>
            <ChevronDown size={16} className={showFilters ? 'rotated' : ''} />
          </button>
          {selectedIds.size > 0 && (
            <div className="logistics-notifications__bulk-actions">
              <span className="logistics-notifications__selected-count">
                {selectedIds.size} selected
              </span>
              <button className="logistics-notifications__bulk-btn" onClick={handleBulkMarkRead}>
                <Check size={16} /> Mark Read
              </button>
              <button className="logistics-notifications__bulk-btn" onClick={handleBulkArchive}>
                <Archive size={16} /> Archive
              </button>
              <button className="logistics-notifications__bulk-btn logistics-notifications__bulk-btn--danger" onClick={handleBulkDelete}>
                <Trash2 size={16} /> Delete
              </button>
              <button className="logistics-notifications__bulk-btn logistics-notifications__bulk-btn--cancel" onClick={() => setSelectedIds(new Set())}>
                <X size={16} /> Clear
              </button>
            </div>
          )}
          {unreadCount > 0 && (
            <button
              className="logistics-notifications__mark-all-read"
              onClick={markAllNotificationsRead}
            >
              <Check size={18} />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="logistics-notifications__filters-panel">
          <div className="logistics-notifications__filters-row">
            <div className="logistics-notifications__filter-group">
              <label>Status</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="logistics-notifications__select"
              >
                <option value="all">All</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="starred">Starred</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="logistics-notifications__filter-group">
              <label>Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="logistics-notifications__select"
              >
                <option value="all">All Types</option>
                {availableTypes.map(type => {
                  const info = getTypeInfo(type);
                  return (
                    <option key={type} value={type}>
                      {info.label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="logistics-notifications__filter-group">
              <label>Priority</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="logistics-notifications__select"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="logistics-notifications__filter-group">
              <label>Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="logistics-notifications__select"
              >
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>

            <div className="logistics-notifications__filter-group">
              <label>Sort</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="logistics-notifications__select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <div className="logistics-notifications__filter-group logistics-notifications__filter-group--search">
              <label>Search</label>
              <div className="logistics-notifications__search-input">
                <Mail size={18} />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="logistics-notifications__search-field"
                />
                {searchQuery && (
                  <button
                    className="logistics-notifications__search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications List */}
      <div className="logistics-notifications__list" role="list" aria-label="Notifications">
        {filteredNotifications.length === 0 ? (
          <div className="logistics-notifications__empty">
            <BellOff size={64} />
            <h3>No notifications found</h3>
            <p>
              {searchQuery || typeFilter !== 'all' || priorityFilter !== 'all' || dateRange !== '7d'
                ? 'Try adjusting your filters or search terms.'
                : 'You\'re all caught up! New notifications will appear here.'}
            </p>
            {searchQuery && (
              <button className="logistics-notifications__clear-search" onClick={() => setSearchQuery('')}>
                Clear search
              </button>
            )}
          </div>
        ) : (
          filteredNotifications.map(notification => {
            const typeInfo = getTypeInfo(notification.type);
            const priorityStyle = PRIORITY_STYLES[notification.priority] || PRIORITY_STYLES.normal;
            const isSelected = selectedIds.has(notification.id);
            const isExpanded = expandedId === notification.id;

            return (
              <article
                key={notification.id}
                className={`logistics-notifications__item ${!notification.read ? 'unread' : ''} ${notification.archived ? 'archived' : ''} ${isSelected ? 'selected' : ''} ${priorityStyle.class}`}
                role="listitem"
                onClick={() => setExpandedId(isExpanded ? null : notification.id)}
              >
                <div className="logistics-notifications__item-main">
                  {/* Checkbox for bulk selection */}
                  <input
                    type="checkbox"
                    className="logistics-notifications__checkbox"
                    checked={isSelected}
                    onChange={(e) => handleSelectOne(notification.id, e.target.checked)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Select notification"
                  />

                  {/* Type Icon */}
                  <div
                    className="logistics-notifications__icon"
                    style={{ backgroundColor: typeInfo.bg, color: typeInfo.color }}
                  >
                    <typeInfo.icon size={20} />
                  </div>

                  {/* Content */}
                  <div className="logistics-notifications__content">
                    <div className="logistics-notifications__content-header">
                      <h4 className="logistics-notifications__title">{notification.title}</h4>
                      <div className="logistics-notifications__meta">
                        <span className="logistics-notifications__time">{formatTimeAgo(notification.createdAt)}</span>
                        <span className={`logistics-notifications__priority ${priorityStyle.class}`}>
                          {priorityStyle.label}
                        </span>
                        {notification.starred && (
                          <button
                            className="logistics-notifications__star active"
                            onClick={(e) => handleToggleStar(notification.id, e)}
                            aria-label="Unstar notification"
                          >
                            <Star size={16} fill="currentColor" />
                          </button>
                        )}
                        {!notification.starred && (
                          <button
                            className="logistics-notifications__star"
                            onClick={(e) => handleToggleStar(notification.id, e)}
                            aria-label="Star notification"
                          >
                            <StarOff size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="logistics-notifications__message">{notification.message}</p>

                    {/* Details row */}
                    {(notification.trackingNumber || notification.orderId || notification.partnerName) && (
                      <div className="logistics-notifications__details">
                        {notification.trackingNumber && (
                          <span className="logistics-notifications__detail">
                            <Package size={14} />
                            <span>Tracking: {notification.trackingNumber}</span>
                          </span>
                        )}
                        {notification.orderId && (
                          <span className="logistics-notifications__detail">
                            <Package size={14} />
                            <span>Order: {notification.orderId}</span>
                          </span>
                        )}
                        {notification.partnerName && (
                          <span className="logistics-notifications__detail">
                            <User size={14} />
                            <span>Partner: {notification.partnerName}</span>
                          </span>
                        )}
                        {notification.amount && (
                          <span className="logistics-notifications__detail logistics-notifications__detail--amount">
                            <Star size={14} />
                            <span>₹{notification.amount.toLocaleString('en-IN')}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Expandable content */}
                    {isExpanded && (
                      <div className="logistics-notifications__expanded">
                        <div className="logistics-notifications__expanded-header">
                          <span className="logistics-notifications__expanded-time">
                            {formatDateTime(notification.createdAt)}
                          </span>
                          <span className="logistics-notifications__expanded-type">
                            {typeInfo.label}
                          </span>
                        </div>
                        {notification.metadata && (
                          <div className="logistics-notifications__metadata">
                            <h5>Additional Details</h5>
                            <ul>
                              {Object.entries(notification.metadata).map(([key, value]) => (
                                <li key={key}>
                                  <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong>{' '}
                                  {typeof value === 'object' ? JSON.stringify(value) : value}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className="logistics-notifications__actions">
                          {!notification.read && (
                            <button
                              className="logistics-notifications__action-btn logistics-notifications__action-btn--primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                markNotificationRead(notification.id);
                              }}
                            >
                              <Check size={16} /> Mark as Read
                            </button>
                          )}
                          {notification.read && (
                            <button
                              className="logistics-notifications__action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                // markNotificationUnread would need to be added to context
                              }}
                            >
                              <Eye size={16} /> Mark as Unread
                            </button>
                          )}
                          {!notification.archived && (
                            <button
                              className="logistics-notifications__action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                archiveNotification(notification.id);
                              }}
                            >
                              <Archive size={16} /> Archive
                            </button>
                          )}
                          {notification.archived && (
                            <button
                              className="logistics-notifications__action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                // unarchiveNotification would need to be added to context
                              }}
                            >
                              <Archive size={16} /> Unarchive
                            </button>
                          )}
                          <button
                            className="logistics-notifications__action-btn logistics-notifications__action-btn--danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm('Delete this notification?')) {
                                deleteNotification(notification.id);
                              }
                            }}
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expand indicator */}
                  <div className="logistics-notifications__expand-indicator">
                    <ChevronDown size={20} className={isExpanded ? 'rotated' : ''} />
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Pagination / Load More */}
      {filteredNotifications.length > 50 && (
        <div className="logistics-notifications__load-more">
          <button className="logistics-notifications__load-more-btn">
            Load more notifications
          </button>
        </div>
      )}
    </div>
  );
}

export default LogisticsNotifications;