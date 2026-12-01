import { motion, AnimatePresence } from 'framer-motion';
import { NavLink, useLocation, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LayoutDashboard, Users, Tractor, User, Package, Tag, ShoppingCart, Star, BarChart2, Bell, Settings, LogOut, Sprout, Brain, CircleDollarSign, FileText, Activity, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './AdminSidebar.css';

const ADMIN_NAV_SECTIONS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, to: '/admin' },
  {
    key: 'users',
    label: 'Manage Users',
    icon: Users,
    to: '/admin/users',
    roles: ['Admin'],
  },
  {
    key: 'farmers',
    label: 'Manage Farmers',
    icon: Tractor,
    to: '/admin/farmers',
    roles: ['Admin'],
  },
  {
    key: 'customers',
    label: 'Manage Customers',
    icon: User,
    to: '/admin/customers',
    roles: ['Admin'],
  },
  {
    key: 'products',
    label: 'Manage Products',
    icon: Package,
    to: '/admin/products',
    roles: ['Admin'],
  },
  {
    key: 'categories',
    label: 'Manage Categories',
    icon: Tag,
    to: '/admin/categories',
    roles: ['Admin'],
  },
  {
    key: 'orders',
    label: 'Manage Orders',
    icon: ShoppingCart,
    to: '/admin/orders',
    roles: ['Admin'],
  },
  {
    key: 'reviews',
    label: 'Reviews & Feedback',
    icon: Star,
    to: '/admin/reviews',
    roles: ['Admin'],
  },
  {
    key: 'analytics',
    label: 'Analytics',
    icon: BarChart2,
    to: '/admin/analytics',
    roles: ['Admin'],
  },
  {
    key: 'payments',
    label: 'Payments',
    icon: CircleDollarSign,
    to: '/admin/payments',
    roles: ['Admin'],
  },
  {
    key: 'reports',
    label: 'Reports',
    icon: FileText,
    to: '/admin/reports',
    roles: ['Admin'],
  },
  {
    key: 'activity',
    label: 'Activity Logs',
    icon: Activity,
    to: '/admin/activity',
    roles: ['Admin'],
  },
  {
    key: 'logistics',
    label: 'Smart Logistics',
    icon: Truck,
    to: '/admin/logistics',
    roles: ['Admin'],
  },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: Bell,
    to: '/admin/notifications',
    roles: ['Admin'],
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: Settings,
    to: '/admin/settings',
    roles: ['Admin'],
  },
  {
    key: 'ai-insights',
    label: 'AI Insights',
    icon: Brain,
    to: '/admin/ai-insights',
    roles: ['Admin'],
  },
];

function AdminSidebar({ isOpen, onClose, onToggleCollapse, isCollapsed }) {
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    onClose();
  };

  const isActive = (to) => {
    if (to === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(to);
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="admin-sidebar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${isOpen ? 'mobile-open' : ''}`}
        animate={{ x: isOpen ? 0 : -280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        role="navigation"
        aria-label="Admin navigation"
      >
        {/* Brand Header */}
        <div className="admin-sidebar__brand">
          <Link to="/admin" className="admin-sidebar__brand-link" onClick={onClose}>
            <span className="admin-sidebar__brand-icon" aria-hidden="true">
              <Sprout size={24} strokeWidth={2.2} />
            </span>
            {!isCollapsed && <span className="admin-sidebar__brand-text">KisanSetu Admin</span>}
          </Link>
          {!isCollapsed && (
            <button
              type="button"
              className="admin-sidebar__collapse-btn"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isCollapsed}
            >
              {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="admin-sidebar__nav" aria-label="Admin sections">
          <ul className="admin-sidebar__list">
            {ADMIN_NAV_SECTIONS.map((section) => (
              <li key={section.key}>
                <NavLink
                  to={section.to}
                  className={() =>
                    `admin-sidebar__item ${isActive(section.to) ? 'admin-sidebar__item--active' : ''}`
                  }
                  onClick={onClose}
                  role="menuitem"
                  aria-current={isActive(section.to) ? 'page' : undefined}
                >
                  <span className="admin-sidebar__icon" aria-hidden="true">
                    <section.icon size={20} />
                  </span>
                  {!isCollapsed && <span className="admin-sidebar__label">{section.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom - Logout */}
        {!isCollapsed && (
          <div className="admin-sidebar__bottom">
            <hr className="admin-sidebar__divider" />
            <button
              type="button"
              className="admin-sidebar__logout"
              onClick={handleLogout}
              role="menuitem"
            >
              <span className="admin-sidebar__icon" aria-hidden="true">
                <LogOut size={20} />
              </span>
              <span className="admin-sidebar__label">Logout</span>
            </button>
          </div>
        )}
      </motion.aside>
    </>
  );
}

export default AdminSidebar;