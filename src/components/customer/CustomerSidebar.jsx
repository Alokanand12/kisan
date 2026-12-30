import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  CircleHelp,
  Clock3,
  Heart,
  Handshake,
  Home,
  LogOut,
  MapPin,
  PackageCheck,
  Settings,
  ShoppingBag,
  ClipboardList,
  ShoppingBasket,
  Star,
  UserRound,
  X,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const primaryLinks = [
  { name: 'Overview', path: '/customer-dashboard/overview', icon: Home, end: true },
  { name: 'Browse Marketplace', path: '/marketplace', icon: ShoppingBasket },
  { name: 'Smart Buyer Matching', path: '/customer-dashboard/smart-matching', icon: Handshake },
  { name: 'FPO & Bulk Procurement', path: '/customer-dashboard/fpo-procurement', icon: Building2, bulkOnly: true },
  { name: 'Post Requirement', path: '/customer-dashboard/post-requirement', icon: ClipboardList, bulkOnly: true },
];

const accountLinks = [
  { name: 'My Orders', path: '/customer-dashboard/orders', icon: ShoppingBag },
  { name: 'Track Orders', path: '/customer-dashboard/track', icon: PackageCheck },
  { name: 'My Wishlist', path: '/customer-dashboard/wishlist', icon: Heart },
  { name: 'Recently Viewed', path: '/customer-dashboard/recently-viewed', icon: Clock3 },
  { name: 'Saved Addresses', path: '/customer-dashboard/addresses', icon: MapPin },
  { name: 'Spending Analytics', path: '/customer-dashboard/spending', icon: BarChart3 },
  { name: 'My Reviews', path: '/customer-dashboard/reviews', icon: Star },
  { name: 'Notifications', path: '/customer-dashboard/notifications', icon: Bell, badge: true },
];

const utilityLinks = [
  { name: 'My Profile', path: '/customer-dashboard/profile', icon: UserRound },
  { name: 'Settings', path: '/customer-dashboard/settings', icon: Settings },
  { name: 'Help & Support', path: '/customer-dashboard/help', icon: CircleHelp },
];

export default function CustomerSidebar({ onToggle, isOpen = false }) {
  const { t } = useLanguage();
  const { unreadCount } = useNotifications();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.fullName || user?.name || 'Customer';

  const closeMenu = () => onToggle?.(false);

  const renderLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.name}
        to={item.path}
        end={item.end}
        className={({ isActive }) => `ks-cd-nav-link${isActive ? ' is-active' : ''}`}
        onClick={closeMenu}
      >
        <Icon size={18} aria-hidden="true" />
        <span>{item.name === 'Overview' ? t('common.home') : item.name === 'Browse Marketplace' ? t('common.marketplace') : item.name === 'Smart Buyer Matching' ? t('pages.sidebar.smartMatching') : item.name === 'FPO & Bulk Procurement' ? t('pages.sidebar.fpoProcurement') : item.name === 'Post Requirement' ? t('pages.sidebar.postRequirement') : item.name === 'My Orders' ? t('common.myOrders') : item.name === 'Track Orders' ? t('common.orderTracking') : item.name === 'My Wishlist' ? t('common.wishlist') : item.name === 'Recently Viewed' ? t('pages.sidebar.recent') : item.name === 'Saved Addresses' ? t('common.addresses') : item.name === 'Spending Analytics' ? t('pages.sidebar.spending') : item.name === 'My Reviews' ? t('common.myReviews') : item.name === 'Notifications' ? t('common.notifications') : item.name === 'My Profile' ? t('common.myProfile') : item.name === 'Settings' ? t('common.settings') : item.name === 'Help & Support' ? t('common.helpSupport') : item.name}</span>
        {item.badge && unreadCount > 0 && (
          <span className="ks-cd-nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </NavLink>
    );
  };

  return (
    <aside className={`customer-sidebar ks-cd-sidebar${isOpen ? ' is-open' : ''}`} aria-label="Customer navigation">
      <div className="ks-cd-brand">
        <span className="ks-cd-brand__mark" aria-hidden="true">
          <ShoppingBasket size={21} />
        </span>
        <span>
          <strong>KisanSetu</strong>
          <small>Fresh from the farm</small>
        </span>
        <button type="button" className="ks-cd-sidebar-close" aria-label="Close navigation" onClick={closeMenu}>
          <X size={19} />
        </button>
      </div>

      <div className="ks-cd-sidebar__section-label">{t('pages.sidebar.workspace')}</div>
      <nav className="ks-cd-sidebar-nav" aria-label="Main">
        {primaryLinks.filter((item) => !item.bulkOnly || user?.role === 'bulk').map(renderLink)}
      </nav>

      <div className="ks-cd-sidebar__section-label">{t('pages.sidebar.account')}</div>
      <nav className="ks-cd-sidebar-nav" aria-label="Customer account">
        {accountLinks.map(renderLink)}
      </nav>

      <div className="ks-cd-sidebar__section-label">{t('pages.sidebar.preferences')}</div>
      <nav className="ks-cd-sidebar-nav" aria-label="Preferences">
        {utilityLinks.map(renderLink)}
      </nav>

      <div className="ks-cd-sidebar__footer">
        <div className="ks-cd-sidebar-user">
          <span className="ks-cd-avatar">{displayName.charAt(0).toUpperCase()}</span>
          <span><strong>{displayName}</strong><small>{t('common.customer')}</small></span>
        </div>
        <button
          type="button"
          className="ks-cd-nav-link ks-cd-logout"
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
        >
          <LogOut size={18} aria-hidden="true" />
          <span>{t('common.logout')}</span>
        </button>
      </div>
    </aside>
  );
}
