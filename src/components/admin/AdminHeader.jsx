import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAdminNotifications } from '../../context/AdminContext';
import { Menu, Bell, User, LogOut, ChevronDown, X, Settings, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '../common/ThemeToggle';
import './AdminHeader.css';

function AdminHeader({ onToggleSidebar, onToggleCollapse, isCollapsed, sidebarOpen }) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useAdminNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setUserMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  const getUserInitials = (name) => {
    if (!name) return 'A';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const handleMarkAllRead = (e) => {
    e.stopPropagation();
    markAllAsRead();
  };

  return (
    <header className="admin-header">
      <div className="admin-header__inner">
        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="admin-header__menu-btn"
          onClick={onToggleSidebar}
          aria-expanded={sidebarOpen}
          aria-controls="admin-sidebar"
          aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Collapse/Expand Toggle (Desktop) */}
        {!sidebarOpen && (
          <button
            type="button"
            className="admin-header__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? <ChevronDown size={18} /> : <ChevronDown size={18} style={{ transform: 'rotate(180deg)' }} />}
          </button>
        )}

        {/* Page Title */}
        <div className="admin-header__title">
          <h1>KisanSetu Admin</h1>
        </div>

        {/* Right Actions */}
        <div className="admin-header__actions">
          <ThemeToggle />
          {/* Notifications */}
          <div className="admin-header__notifications" ref={notifRef}>
            <button
              type="button"
              className="admin-header__icon-btn"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={notifOpen}
              aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
            >
              <Bell size={20} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="admin-header__badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  className="admin-header__notif-dropdown"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  role="listbox"
                  aria-label="Notifications"
                >
                  <div className="admin-header__notif-header">
                    <h3>Notifications</h3>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="admin-header__mark-all-read"
                        onClick={handleMarkAllRead}
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="admin-header__notif-list">
                    {notifications.length === 0 ? (
                      <div className="admin-header__notif-empty">
                        <Bell size={32} />
                        <p>No notifications yet</p>
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((notif) => (
                        <div
                          key={notif.id}
                          className={`admin-header__notif-item ${!notif.read ? 'unread' : ''}`}
                          role="option"
                        >
                          <div className="admin-header__notif-icon">
                            {notif.type === 'farmer_registration' && <User size={16} />}
                            {notif.type === 'customer_registration' && <User size={16} />}
                            {notif.type === 'product_listing' && <User size={16} />}
                            {notif.type === 'order' && <User size={16} />}
                          </div>
                          <div className="admin-header__notif-content">
                            <h4>{notif.title}</h4>
                            <p>{notif.message}</p>
                            <span className="admin-header__notif-time">{formatTime(notif.time)}</span>
                          </div>
                          {!notif.read && (
                            <button
                              type="button"
                              className="admin-header__notif-mark-read"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notif.id);
                              }}
                              aria-label="Mark as read"
                            >
                              <span className="admin-header__notif-dot" />
                            </button>
                          )}
                          <button
                            type="button"
                            className="admin-header__notif-delete"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notif.id);
                            }}
                            aria-label="Delete notification"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  {notifications.length > 10 && (
                    <div className="admin-header__notif-footer">
                      <span>Showing 10 of {notifications.length} notifications</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Menu */}
          <div className="admin-header__user" ref={userMenuRef}>
            <button
              type="button"
              className="admin-header__user-trigger"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              aria-label="User menu"
            >
              <div className="admin-header__user-avatar" aria-hidden="true">
                {user?.avatar ? (
                  <img src={user.avatar} alt="" />
                ) : (
                  getUserInitials(user?.name)
                )}
              </div>
              <span className="admin-header__user-name">{user?.name || 'Admin'}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  className="admin-header__user-dropdown"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                >
                  <div className="admin-header__user-header">
                    <div className="admin-header__user-avatar admin-header__user-avatar--large" aria-hidden="true">
                      {user?.avatar ? (
                        <img src={user.avatar} alt="" />
                      ) : (
                        getUserInitials(user?.name)
                      )}
                    </div>
                    <div>
                      <p className="admin-header__user-name-large">{user?.name || 'Admin'}</p>
                      <p className="admin-header__user-role">Administrator</p>
                      <p className="admin-header__user-email">{user?.email || user?.mobile}</p>
                    </div>
                  </div>
                  <hr className="admin-header__user-divider" />
                  <ul className="admin-header__user-menu" role="menu">
                    <li>
                      <button type="button" role="menuitem" className="admin-header__user-menu-item">
                        <Settings size={16} />
                        <span>Profile Settings</span>
                      </button>
                    </li>
                    <li>
                      <button type="button" role="menuitem" className="admin-header__user-menu-item">
                        <HelpCircle size={16} />
                        <span>Help & Support</span>
                      </button>
                    </li>
                    <li>
                      <hr className="admin-header__user-divider" />
                    </li>
                    <li>
                      <button
                        type="button"
                        role="menuitem"
                        className="admin-header__user-menu-item admin-header__user-menu-item--logout"
                        onClick={handleLogout}
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </li>
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;