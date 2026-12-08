import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Heart,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingCart,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotifications } from '../../context/NotificationContext';
import ThemeToggle from '../common/ThemeToggle';

const routeLabels = {
  overview: 'Overview',
  orders: 'My Orders',
  track: 'Track Orders',
  tracking: 'Track Orders',
  cart: 'My Cart',
  wishlist: 'My Wishlist',
  addresses: 'Saved Addresses',
  recommendations: 'For You',
  'smart-matching': 'Smart Buyer Matching',
  'fpo-procurement': 'FPO & Bulk Procurement',
  spending: 'Spending Analytics',
  'recently-viewed': 'Recently Viewed',
  reviews: 'My Reviews',
  notifications: 'Notifications',
  profile: 'My Profile',
  settings: 'Settings',
  help: 'Help & Support',
};

export default function CustomerHeader({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { totalItems } = useWishlist();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const displayName = user?.fullName || user?.name || 'Customer';
  const breadcrumbs = location.pathname
    .split('/')
    .filter(Boolean)
    .slice(1)
    .map((part) => routeLabels[part] || part.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()));

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (query) navigate(`/marketplace?search=${encodeURIComponent(query)}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="customer-header ks-cd-header">
      <div className="ks-cd-header__leading">
        <button
          type="button"
          className="ks-cd-icon-button ks-cd-menu-button"
          aria-label="Open customer navigation"
          onClick={() => onToggleSidebar?.(true)}
        >
          <Menu size={19} />
        </button>
        <nav className="ks-cd-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/customer-dashboard/overview">Dashboard</Link>
          {breadcrumbs.map((label, index) => (
            <span key={`${label}-${index}`} className="ks-cd-breadcrumbs__current">
              <ChevronRight size={14} aria-hidden="true" />
              {label}
            </span>
          ))}
        </nav>
      </div>

      <form className="ks-cd-header-search" onSubmit={submitSearch} role="search">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search marketplace products"
          placeholder="Search fresh produce..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <kbd>Enter</kbd>
      </form>

      <div className="ks-cd-header__actions">
        <ThemeToggle className="ks-cd-theme-toggle" />
        <Link
          to="/customer-dashboard/wishlist"
          className="ks-cd-icon-button ks-cd-shortcut"
          aria-label={`Wishlist${totalItems ? `, ${totalItems} items` : ''}`}
          title="Wishlist"
        >
          <Heart size={19} />
          {totalItems > 0 && <span className="ks-cd-count">{totalItems > 9 ? '9+' : totalItems}</span>}
        </Link>
        <Link
          to="/customer-dashboard/cart"
          className="ks-cd-icon-button ks-cd-shortcut"
          aria-label={`Cart${itemCount ? `, ${itemCount} items` : ''}`}
          title="Cart"
        >
          <ShoppingCart size={19} />
          {itemCount > 0 && <span className="ks-cd-count">{itemCount > 9 ? '9+' : itemCount}</span>}
        </Link>
        <Link
          to="/customer-dashboard/notifications"
          className="ks-cd-icon-button ks-cd-shortcut"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
          title="Notifications"
        >
          <Bell size={19} />
          {unreadCount > 0 && <span className="ks-cd-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </Link>

        <div className="ks-cd-profile-menu">
          <button
            type="button"
            className="ks-cd-profile-trigger"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen((open) => !open)}
          >
            <span className="ks-cd-avatar">
              {user?.avatar ? <img src={user.avatar} alt="" /> : displayName.charAt(0).toUpperCase()}
            </span>
            <span className="ks-cd-profile-trigger__text">
              <strong>{displayName}</strong>
              <small>Customer account</small>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {profileOpen && (
            <div className="ks-cd-profile-dropdown" role="menu">
              <div className="ks-cd-profile-dropdown__identity">
                <strong>{displayName}</strong>
                <span>{user?.email}</span>
              </div>
              <Link to="/customer-dashboard/profile" role="menuitem" onClick={() => setProfileOpen(false)}>
                <UserRound size={16} /> My Profile
              </Link>
              <Link to="/customer-dashboard/settings" role="menuitem" onClick={() => setProfileOpen(false)}>
                <Settings size={16} /> Settings
              </Link>
              <button type="button" role="menuitem" onClick={handleLogout}>
                <LogOut size={16} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
