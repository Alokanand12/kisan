import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, MoreVertical, Sprout, X, ShoppingCart, Heart, Bell, LogOut, User, Settings, Truck, Wallet, BarChart2, Package, Star, MessageSquare, HelpCircle, Layout, Database, Users, Cog } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotifications } from '../../context/NotificationContext';
import LanguageSelector from '../common/LanguageSelector';
import ThemeToggle from '../common/ThemeToggle';
import './Navbar.css';

const NAV_LINKS = [
  { labelKey: 'common.home', to: '/' },
  { labelKey: 'common.marketplace', to: '/marketplace' },
  { labelKey: 'common.tools', to: '/tools' },
  { labelKey: 'common.demandIntelligence', to: '/demand-intelligence' },
  { labelKey: 'common.aboutUs', to: '/#why-kisansetu' },
  { labelKey: 'common.aiInsights', to: '/#ai-insights' },
  { labelKey: 'common.forFarmers', to: '/register?role=farmer' },
  { labelKey: 'common.bulkBuyers', to: '/register?role=bulk' },
];

// Show guests the admin entry point while keeping it hidden from non-admin users.
const ADMIN_NAV_LINK = { labelKey: 'common.admin', to: '/admin' };

const CUSTOMER_MENU_ITEMS = [
  { labelKey: 'common.myProfile', icon: User, to: '/customer-dashboard/profile' },
  { labelKey: 'common.myOrders', icon: Package, to: '/customer-dashboard/orders' },
  { labelKey: 'common.orderTracking', icon: Truck, to: '/customer-dashboard/tracking' },
  { labelKey: 'common.cart', icon: ShoppingCart, to: '/customer-dashboard/cart' },
  { labelKey: 'common.wishlist', icon: Heart, to: '/customer-dashboard/wishlist' },
  { labelKey: 'common.addresses', icon: Settings, to: '/customer-dashboard/addresses' },
  { labelKey: 'common.myReviews', icon: Star, to: '/customer-dashboard/reviews' },
  { labelKey: 'common.notifications', icon: Bell, to: '/customer-dashboard/notifications' },
  { labelKey: 'common.settings', icon: Settings, to: '/customer-dashboard/settings' },
  { labelKey: 'common.helpSupport', icon: HelpCircle, to: '/customer-dashboard/help' },
];

const FARMER_MENU_ITEMS = [
  { labelKey: 'common.farmerDashboard', icon: BarChart2, to: '/farmer-dashboard' },
  { labelKey: 'common.myProducts', icon: Package, to: '/farmer-dashboard/products' },
  { labelKey: 'common.addProduct', icon: Sprout, to: '/farmer-dashboard/add-product' },
  { labelKey: 'common.ordersReceived', icon: Truck, to: '/farmer-dashboard/orders' },
  { labelKey: 'common.earnings', icon: Wallet, to: '/farmer-dashboard/earnings' },
  { labelKey: 'common.analytics', icon: BarChart2, to: '/farmer-dashboard/analytics' },
  { labelKey: 'common.productReviews', icon: Star, to: '/farmer-dashboard/reviews' },
  { labelKey: 'common.customerFeedback', icon: MessageSquare, to: '/farmer-dashboard/feedback' },
  { labelKey: 'common.profile', icon: User, to: '/farmer-dashboard/profile' },
  { labelKey: 'common.settings', icon: Settings, to: '/farmer-dashboard/settings' },
];

const ADMIN_MENU_ITEMS = [
  { labelKey: 'common.adminDashboard', icon: Layout, to: '/admin' },
  { labelKey: 'common.manageUsers', icon: Users, to: '/admin/users' },
  { labelKey: 'common.manageFarmers', icon: User, to: '/admin/farmers' },
  { labelKey: 'common.manageCustomers', icon: Users, to: '/admin/customers' },
  { labelKey: 'common.manageProducts', icon: Package, to: '/admin/products' },
  { labelKey: 'common.manageCategories', icon: Database, to: '/admin/categories' },
  { labelKey: 'common.manageOrders', icon: Truck, to: '/admin/orders' },
  { labelKey: 'common.reviewsFeedback', icon: Star, to: '/admin/reviews' },
  { labelKey: 'common.reportsAnalytics', icon: BarChart2, to: '/admin/analytics' },
  { labelKey: 'common.notifications', icon: Bell, to: '/admin/notifications' },
  { labelKey: 'common.settings', icon: Cog, to: '/admin/settings' },
  { labelKey: 'common.helpSupport', icon: HelpCircle, to: '/admin/help' },
];

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { t } = useLanguage();
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const { itemCount: cartCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const userMenuRef = useRef(null);
  const cartRef = useRef(null);

  const closeMobileMenu = () => setMobileOpen(false);
  const closeUserMenu = () => setUserMenuOpen(false);
  const closeCart = () => setCartOpen(false);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setCartOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setUserMenuOpen(false);
        setCartOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
      if (cartRef.current && !cartRef.current.contains(event.target)) {
        setCartOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isLinkActive = (to) => {
    const hashIndex = to.indexOf('#');
    if (hashIndex >= 0) {
      return (
        location.pathname === to.slice(0, hashIndex) &&
        location.hash === to.slice(hashIndex)
      );
    }
    if (to.includes('?')) {
      return `${location.pathname}${location.search}` === to;
    }
    return location.pathname === to && !location.search && !location.hash;
  };

  const handleLogout = () => {
    logout();
    closeUserMenu();
    navigate('/');
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderMenuItems = (items) => (
    <ul className="ks-user-menu__list" role="menu">
      {items.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            role="menuitem"
            onClick={closeUserMenu}
            className="ks-user-menu__item"
          >
            <item.icon size={18} aria-hidden="true" />
            <span>{t(item.labelKey || item.label)}</span>
          </Link>
        </li>
      ))}
      <li>
        <hr className="ks-user-menu__divider" />
      </li>
      <li>
        <button
          type="button"
          role="menuitem"
          onClick={handleLogout}
          className="ks-user-menu__item ks-user-menu__item--logout"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>{t('common.logout')}</span>
        </button>
      </li>
    </ul>
  );

  return (
    <header className="ks-navbar">
      <div className="container ks-navbar__inner">
        <Link to="/" className="ks-navbar__brand" aria-label="KisanSetu Home">
          <span className="ks-navbar__brand-icon" aria-hidden="true">
            <Sprout size={20} strokeWidth={2.2} />
          </span>
          <span>KisanSetu</span>
        </Link>

        <nav aria-label="Primary Navigation">
          <ul className="ks-navbar__links">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={() =>
                    `ks-navbar__link ${
                      isLinkActive(item.to) ? 'ks-navbar__link--active' : ''
                    }`
                  }
                >
                  {t(item.labelKey)}
                </NavLink>
              </li>
            ))}
            {(!isAuthenticated || user?.role === 'admin') && (
              <li>
                <NavLink
                  to={ADMIN_NAV_LINK.to}
                  className={() =>
                    `ks-navbar__link ${
                      isLinkActive(ADMIN_NAV_LINK.to) ? 'ks-navbar__link--active' : ''
                    }`
                  }
                >
                  {t(ADMIN_NAV_LINK.labelKey)}
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="ks-navbar__actions">
          <LanguageSelector compact />
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <div className="ks-navbar__icon-btn" ref={cartRef}>
                <button
                  type="button"
                  className="ks-icon-btn"
                  onClick={() => {
                    setCartOpen(!cartOpen);
                    setUserMenuOpen(false);
                    navigate('/customer-dashboard/cart');
                  }}
                  aria-label={`Cart ${cartCount > 0 ? `(${cartCount} items)` : '(empty)'}`}
                  aria-expanded={cartOpen}
                >
                  <ShoppingCart size={20} aria-hidden="true" />
                  {cartCount > 0 && (
                    <span className="ks-icon-btn__badge">{cartCount > 99 ? '99+' : cartCount}</span>
                  )}
                </button>
              </div>

              <div className="ks-navbar__icon-btn">
                <button
                  type="button"
                  className="ks-icon-btn"
                  onClick={() => navigate('/customer-dashboard/wishlist')}
                  aria-label={`Wishlist ${wishlistCount > 0 ? `(${wishlistCount} items)` : '(empty)'}`}
                >
                  <Heart size={20} aria-hidden="true" />
                  {wishlistCount > 0 && (
                    <span className="ks-icon-btn__badge">{wishlistCount > 99 ? '99+' : wishlistCount}</span>
                  )}
                </button>
              </div>

              <div className="ks-navbar__icon-btn">
                <button
                  type="button"
                  className="ks-icon-btn"
                  onClick={() => navigate('/customer-dashboard/notifications')}
                  aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
                >
                  <Bell size={20} aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="ks-icon-btn__badge ks-icon-btn__badge--notification">{unreadCount > 99 ? '99+' : unreadCount}</span>
                  )}
                </button>
              </div>

              <div className="ks-user-menu" ref={userMenuRef}>
                <button
                  type="button"
                  className="ks-user-menu__trigger"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  aria-label="User menu"
                >
                  <div className="ks-user-menu__avatar" aria-hidden="true">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="" />
                    ) : (
                      getUserInitials(user?.name)
                    )}
                  </div>
                  <span className="ks-user-menu__name">{user?.name || 'User'}</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div className="ks-user-menu__dropdown" role="menu">
                    <div className="ks-user-menu__header">
                      <div className="ks-user-menu__avatar ks-user-menu__avatar--large" aria-hidden="true">
                        {user?.avatar ? (
                          <img src={user.avatar} alt="" />
                        ) : (
                          getUserInitials(user?.name)
                        )}
                      </div>
                      <div className="ks-user-menu__info">
                        <p className="ks-user-menu__name-large">{user?.name || 'User'}</p>
                        <p className="ks-user-menu__role">{user?.role === 'farmer' ? 'Farmer' : user?.role === 'bulk' ? 'Bulk Buyer' : user?.role === 'admin' ? 'Administrator' : 'Customer'}</p>
                        <p className="ks-user-menu__email">{user?.email || user?.mobile}</p>
                      </div>
                    </div>
                    {user?.role === 'farmer' ? renderMenuItems(FARMER_MENU_ITEMS) : user?.role === 'admin' ? renderMenuItems(ADMIN_MENU_ITEMS) : renderMenuItems(CUSTOMER_MENU_ITEMS)}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="ks-navbar__login-btn">
                Login
              </Link>
              <Link to="/register" className="ks-navbar__cta-btn">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="ks-navbar__toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={20} /> : <MoreVertical size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            className="ks-mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
          >
            <div className="container ks-mobile-menu__inner">
              <div className="ks-mobile-menu__footer">
                <ThemeToggle />
                <LanguageSelector inMobileMenu />

                {isAuthenticated ? (
                  <div className="ks-mobile-menu__user">
                    <div className="ks-mobile-menu__user-info">
                      <div className="ks-user-menu__avatar ks-user-menu__avatar--large" aria-hidden="true">
                        {user?.avatar ? (
                          <img src={user.avatar} alt="" />
                        ) : (
                          getUserInitials(user?.name)
                        )}
                      </div>
                      <div>
                        <p className="ks-user-menu__name-large">{user?.name || 'User'}</p>
                        <p className="ks-user-menu__role">{user?.role === 'farmer' ? 'Farmer' : user?.role === 'bulk' ? 'Bulk Buyer' : user?.role === 'admin' ? 'Administrator' : 'Customer'}</p>
                      </div>
                    </div>
                    {user?.role === 'farmer' ? renderMenuItems(FARMER_MENU_ITEMS) : user?.role === 'admin' ? renderMenuItems(ADMIN_MENU_ITEMS) : renderMenuItems(CUSTOMER_MENU_ITEMS)}
                  </div>
                ) : (
                  <div className="ks-mobile-menu__buttons">
                    <Link
                      to="/login"
                      className="ks-navbar__login-btn"
                      onClick={closeMobileMenu}
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="ks-navbar__cta-btn"
                      onClick={closeMobileMenu}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>

              <ul className="ks-mobile-menu__links">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={closeMobileMenu}
                      className={() =>
                        `ks-mobile-menu__link ${
                          isLinkActive(item.to) ? 'ks-mobile-menu__link--active' : ''
                        }`
                      }
                    >
                      {t(item.labelKey)}
                    </NavLink>
                  </li>
                ))}
                {(!isAuthenticated || user?.role === 'admin') && (
                  <li>
                    <NavLink
                      to={ADMIN_NAV_LINK.to}
                      onClick={closeMobileMenu}
                      className={() =>
                        `ks-mobile-menu__link ${
                          isLinkActive(ADMIN_NAV_LINK.to) ? 'ks-mobile-menu__link--active' : ''
                        }`
                      }
                    >
                      {t(ADMIN_NAV_LINK.labelKey)}
                    </NavLink>
                  </li>
                )}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
