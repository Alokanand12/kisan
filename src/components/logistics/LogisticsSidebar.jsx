import { useState, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Truck,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  Package,
  UserCheck,
  AlertTriangle,
  RotateCcw,
  Ban,
  Brain,
  Route,
  ClipboardList,
  Calculator,
} from 'lucide-react';
import './LogisticsSidebar.css';

const navigationItems = [
  { path: '/admin/logistics', label: 'Overview', icon: LayoutDashboard, exact: true },
  { path: '/admin/logistics/shipments', label: 'All Shipments', icon: Package },
  { path: '/admin/logistics/pending', label: 'Pending Assignment', icon: Clock },
  { path: '/admin/logistics/dispatch', label: 'Dispatch Management', icon: ClipboardList },
  { path: '/admin/logistics/routes', label: 'Route Planning', icon: Route },
  { path: '/admin/logistics/shipping-calculator', label: 'Shipping Calculator', icon: Calculator },
  { path: '/admin/logistics/partners', label: 'Delivery Partners', icon: Users },
  { path: '/admin/logistics/active', label: 'Active Deliveries', icon: Truck },
  { path: '/admin/logistics/completed', label: 'Completed', icon: CheckCircle2 },
  { path: '/admin/logistics/cancelled', label: 'Cancelled', icon: XCircle },
  { path: '/admin/logistics/analytics', label: 'Delivery Analytics', icon: BarChart3 },
  { path: '/admin/logistics/notifications', label: 'Notifications', icon: Bell },
  { path: '/admin/logistics/settings', label: 'Settings', icon: Settings },
  { path: '/admin/logistics/ai-insights', label: 'AI Insights', icon: Brain },
];

const statusIcons = {
  order_placed: Package,
  order_confirmed: CheckCircle2,
  assigned: UserCheck,
  picked_up: Package,
  in_transit: Truck,
  out_for_delivery: MapPin,
  attempted: AlertTriangle,
  delivered: CheckCircle2,
  failed: XCircle,
  returned: RotateCcw,
  cancelled: Ban,
};

function LogisticsSidebar({ isOpen, onClose, onToggleCollapse, isCollapsed }) {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState(null);

  const sidebarClass = useMemo(() => {
    let cls = 'logistics-sidebar';
    if (isOpen) cls += ' logistics-sidebar--open';
    if (isCollapsed) cls += ' logistics-sidebar--collapsed';
    return cls;
  }, [isOpen, isCollapsed]);

  const handleItemClick = () => {
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <aside className={sidebarClass} role="navigation" aria-label="Logistics navigation">
      <div className="logistics-sidebar__header">
        <div className="logistics-sidebar__brand">
          {!isCollapsed && (
            <>
              <div className="logistics-sidebar__logo" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="32" height="32" rx="8" fill="currentColor"/>
                  <path d="M8 16L14 22L24 10" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="logistics-sidebar__title">KisanSetu Logistics</span>
            </>
          )}
        </div>
        <button
          className="logistics-sidebar__toggle"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="logistics-sidebar__nav" aria-label="Main navigation">
        <ul className="logistics-sidebar__list" role="list">
          {navigationItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (!item.exact && location.pathname.startsWith(item.path + '/'));
            const Icon = item.icon;

            return (
              <li key={item.path} className="logistics-sidebar__list-item">
                <NavLink
                  to={item.path}
                  className={`logistics-sidebar__link ${isActive ? 'logistics-sidebar__link--active' : ''}`}
                  onClick={handleItemClick}
                  onMouseEnter={() => setHoveredItem(item.path)}
                  onMouseLeave={() => setHoveredItem(null)}
                  aria-current={isActive ? 'page' : undefined}
                  title={isCollapsed ? item.label : ''}
                >
                  <span className="logistics-sidebar__icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  {!isCollapsed && (
                    <span className="logistics-sidebar__label">{item.label}</span>
                  )}
                  {isCollapsed && hoveredItem === item.path && (
                    <span className="logistics-sidebar__tooltip">{item.label}</span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {!isCollapsed && (
        <div className="logistics-sidebar__footer">
          <div className="logistics-sidebar__status-section">
            <h3 className="logistics-sidebar__section-title">Status Workflow</h3>
            <ul className="logistics-sidebar__status-list" role="list">
              {Object.entries(statusIcons).map(([status, Icon]) => (
                <li key={status} className="logistics-sidebar__status-item">
                  <span className="logistics-sidebar__status-icon" aria-hidden="true">
                    <Icon size={14} />
                  </span>
                  <span className="logistics-sidebar__status-label">
                    {status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="logistics-sidebar__overlay" onClick={onClose} aria-hidden="true" />
    </aside>
  );
}

export default LogisticsSidebar;