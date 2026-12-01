import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLogistics } from '../../context/LogisticsContext';
import {
  Menu,
  Bell,
  Search,
  User,
  LogOut,
  ChevronDown,
  Truck,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Ban,
  Settings,
} from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import './LogisticsHeader.css';

function LogisticsHeader({ onToggleSidebar, onToggleCollapse, isCollapsed, sidebarOpen }) {
  const { user, logout } = useAuth();
  const { notifications, shipments, getUnreadCount, markNotificationRead, archiveNotification } = useLogistics();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);
  const notificationsRef = useRef(null);
  const searchRef = useRef(null);
  const [searchResults, setSearchResults] = useState([]);

  // Get unread notifications count
  const unreadCount = user ? getUnreadCount(user.id, user.role) : 0;

  // Filter notifications for current user
  const userNotifications = user
    ? notifications
        .filter(n =>
          !n.archived && (
            (n.recipientRoles || []).includes(user.role) ||
            (n.recipientIds || []).map(String).includes(String(user.id)) ||
            (n.recipientRoles || []).includes('all')
          )
        )
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10)
    : [];

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchResults([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search shipments
  const handleSearch = (e) => {
    const query = e.target.value.trim();
    setSearchQuery(query);
    if (query.length >= 2) {
      const normalizedQuery = query.toLowerCase();
      const results = shipments
        .filter((shipment) => [
          shipment.trackingNumber,
          shipment.orderId,
          shipment.customerName,
          shipment.assignedPartnerName,
          shipment.carrier,
        ].some((value) => String(value || '').toLowerCase().includes(normalizedQuery)))
        .slice(0, 5)
        .map((shipment) => ({
          id: shipment.id,
          entityId: shipment.id,
          entityType: 'shipment',
          type: 'new_shipment',
          title: shipment.trackingNumber,
          message: `Order ${shipment.orderId} · ${shipment.customerName}`,
          createdAt: shipment.updatedAt || shipment.createdAt,
        }));
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleNotificationClick = (notification) => {
    if (notification.type !== 'new_shipment' || notifications.some((item) => item.id === notification.id)) {
      markNotificationRead(notification.id);
    }
    // Navigate based on notification entity
    if (notification.entityType === 'shipment') {
      navigate(`/admin/logistics/shipments/${notification.entityId || notification.id}`);
    }
    setNotificationsOpen(false);
  };

  const handleArchiveNotification = (e, notificationId) => {
    e.stopPropagation();
    archiveNotification(notificationId);
  };

  const handleProfileAction = (action) => {
    setProfileOpen(false);
    switch (action) {
      case 'profile':
        navigate('/admin/profile');
        break;
      case 'settings':
        navigate('/admin/logistics/settings');
        break;
      case 'logout':
        logout();
        break;
      default:
        break;
    }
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
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order': return <Package size={16} />;
      case 'payment': return <Truck size={16} />;
      case 'status_change': return <AlertTriangle size={16} />;
      case 'new_shipment': return <Package size={16} />;
      case 'delivery': return <CheckCircle2 size={16} />;
      case 'cancelled': return <XCircle size={16} />;
      case 'returned': return <RotateCcw size={16} />;
      case 'failed': return <Ban size={16} />;
      default: return <Bell size={16} />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'order': return 'var(--color-info)';
      case 'payment': return 'var(--color-warning)';
      case 'status_change': return 'var(--color-primary)';
      case 'new_shipment': return 'var(--color-secondary)';
      case 'delivery': return 'var(--color-success)';
      case 'cancelled': return 'var(--color-error)';
      case 'returned': return 'var(--color-purple)';
      case 'failed': return 'var(--color-error)';
      default: return 'var(--color-text-muted)';
    }
  };

  return (
    <header className="logistics-header" role="banner">
      <div className="logistics-header__left">
        <button
          className="logistics-header__menu-btn"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={sidebarOpen}
        >
          <Menu size={24} />
        </button>
        <button
          className="logistics-header__collapse-btn"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronDown size={20} />
        </button>

        <div className="logistics-header__search" ref={searchRef}>
          <Search className="logistics-header__search-icon" size={18} />
          <input
            type="search"
            className="logistics-header__search-input"
            placeholder="Search shipments, tracking numbers..."
            value={searchQuery}
            onChange={handleSearch}
            onFocus={() => {
              if (searchQuery.length >= 2) handleSearch({ target: { value: searchQuery } });
            }}
            aria-label="Search shipments"
            autoComplete="off"
          />
          {searchResults.length > 0 && (
            <div className="logistics-header__search-results" role="listbox">
              {searchResults.map((result) => (
                <div
                  key={result.id}
                  className="logistics-header__search-result"
                  role="option"
                  onClick={() => handleNotificationClick(result)}
                >
                  <span style={{ color: getNotificationColor(result.type) }}>
                    {getNotificationIcon(result.type)}
                  </span>
                  <div className="logistics-header__search-result-content">
                    <span className="logistics-header__search-result-title">{result.title}</span>
                    <span className="logistics-header__search-result-time">{formatTimeAgo(result.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="logistics-header__center">
        <h1 className="logistics-header__page-title">
          {location.pathname.split('/').pop()?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Logistics Dashboard'}
        </h1>
      </div>

      <div className="logistics-header__right">
        <ThemeToggle />

        {/* Notifications */}
        <div className="logistics-header__dropdown" ref={notificationsRef}>
          <button
            className="logistics-header__icon-btn logistics-header__icon-btn--notifications"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            aria-haspopup="true"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="logistics-header__badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {notificationsOpen && (
            <div className="logistics-header__notifications-panel" role="menu">
              <div className="logistics-header__notifications-header">
                <h3>Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    className="logistics-header__mark-all-read"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Mark all as read would need a function in context
                    }}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="logistics-header__notifications-list" role="list">
                {userNotifications.length === 0 ? (
                  <div className="logistics-header__notifications-empty">
                    <Bell size={32} />
                    <p>No notifications</p>
                    <span>You're all caught up!</span>
                  </div>
                ) : (
                  userNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`logistics-header__notification-item ${!notification.read ? 'logistics-header__notification-item--unread' : ''}`}
                      role="menuitem"
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="logistics-header__notification-icon" style={{ color: getNotificationColor(notification.type) }}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="logistics-header__notification-content">
                        <div className="logistics-header__notification-header-row">
                          <h4 className="logistics-header__notification-title">{notification.title}</h4>
                          <span className="logistics-header__notification-time">{formatTimeAgo(notification.createdAt)}</span>
                        </div>
                        <p className="logistics-header__notification-message">{notification.message}</p>
                        {notification.entityType && (
                          <span className="logistics-header__notification-entity">
                            {notification.entityType}: {notification.entityId}
                          </span>
                        )}
                      </div>
                      {!notification.read && (
                        <div className="logistics-header__unread-indicator" />
                      )}
                      <button
                        className="logistics-header__notification-archive"
                        onClick={(e) => handleArchiveNotification(e, notification.id)}
                        aria-label="Archive notification"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="logistics-header__notifications-footer">
                <button className="logistics-header__view-all" onClick={() => { navigate('/admin/logistics/notifications'); setNotificationsOpen(false); }}>
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="logistics-header__dropdown" ref={profileRef}>
          <button
            className="logistics-header__profile-btn"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-label="User menu"
            aria-expanded={profileOpen}
            aria-haspopup="true"
          >
            <div className="logistics-header__avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                <User size={20} />
              )}
            </div>
            <span className="logistics-header__user-name">{user?.name || 'User'}</span>
            <ChevronDown size={16} />
          </button>

          {profileOpen && (
            <div className="logistics-header__profile-panel" role="menu">
              <div className="logistics-header__profile-header">
                <div className="logistics-header__profile-avatar">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" />
                  ) : (
                    <User size={32} />
                  )}
                </div>
                <div className="logistics-header__profile-info">
                  <h4>{user?.name || 'User'}</h4>
                  <span className="logistics-header__profile-role">{user?.role || 'user'}</span>
                </div>
              </div>
              <div className="logistics-header__profile-divider" />
              <div className="logistics-header__profile-menu" role="list">
                <button
                  className="logistics-header__profile-item"
                  role="menuitem"
                  onClick={() => handleProfileAction('profile')}
                >
                  <User size={18} />
                  <span>Profile</span>
                </button>
                <button
                  className="logistics-header__profile-item"
                  role="menuitem"
                  onClick={() => handleProfileAction('settings')}
                >
                  <Settings size={18} />
                  <span>Settings</span>
                </button>
                <div className="logistics-header__profile-divider" />
                <button
                  className="logistics-header__profile-item logistics-header__profile-item--danger"
                  role="menuitem"
                  onClick={() => handleProfileAction('logout')}
                >
                  <LogOut size={18} />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default LogisticsHeader;