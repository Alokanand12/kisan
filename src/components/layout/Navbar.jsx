import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, MoreVertical, Sprout, X, ShoppingCart, Heart, Bell, LogOut, User, Settings, Truck, Wallet, BarChart2, Package, Star, MessageSquare, HelpCircle, Layout, Database, Users, Cog, Home, Store, Wrench, Bot, LogIn, Building2, ShieldCheck, ChevronLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotifications } from '../../context/NotificationContext';
import LanguageSelector from '../common/LanguageSelector';
import ThemeToggle from '../common/ThemeToggle';
import { acquireOverlayScrollLock } from '../../utils/overlayScrollLock';
import './Navbar.css';

const NAV_LINKS = [
  { labelKey: 'common.home', to: '/' },
  { labelKey: 'common.marketplace', to: '/marketplace' },
  { labelKey: 'common.tools', to: '/tools' },
  { labelKey: 'common.impact', to: '/impact' },
  { labelKey: 'common.demandIntelligence', to: '/demand-intelligence' },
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
  const [mobileDrawerView, setMobileDrawerView] = useState('menu');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { t } = useLanguage();
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const { itemCount: cartCount } = useCart();
  const { totalItems: wishlistCount } = useWishlist();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const userMenuRef = useRef(null);
  const cartRef = useRef(null);

  const clearMobileMenuHistoryMarker = () => {
    if (window.history.state?.kisanSetuMobileMenu) {
      const nextState = { ...window.history.state };
      delete nextState.kisanSetuMobileMenu;
      window.history.replaceState(nextState, '', window.location.href);
    }
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileDrawerView('menu');
    clearMobileMenuHistoryMarker();
  };
  const closeMobileMenuViaHistory = () => {
    setMobileOpen(false);
    setMobileDrawerView('menu');
    if (window.history.state?.kisanSetuMobileMenu) {
      window.history.back();
    } else {
      clearMobileMenuHistoryMarker();
    }
  };
  const closeUserMenu = () => setUserMenuOpen(false);
  const closeCart = () => setCartOpen(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const releaseScrollLock = acquireOverlayScrollLock();
    window.dispatchEvent(new CustomEvent('ks-overlay-open', { detail: 'navbar' }));

    if (!window.history.state?.kisanSetuMobileMenu) {
      window.history.pushState(
        { ...window.history.state, kisanSetuMobileMenu: true },
        '',
        window.location.href,
      );
    }

    const handleSystemBack = () => {
      setMobileOpen(false);
      setMobileDrawerView('menu');
    };
    window.addEventListener('popstate', handleSystemBack);

    return () => {
      window.removeEventListener('popstate', handleSystemBack);
      releaseScrollLock();
      if (window.history.state?.kisanSetuMobileMenu) {
        const nextState = { ...window.history.state };
        delete nextState.kisanSetuMobileMenu;
        window.history.replaceState(nextState, '', window.location.href);
      }
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleOtherOverlayOpen = (event) => {
      if (event.detail !== 'navbar') {
        setMobileOpen(false);
        setMobileDrawerView('menu');
      }
    };

    window.addEventListener('ks-overlay-open', handleOtherOverlayOpen);
    return () => window.removeEventListener('ks-overlay-open', handleOtherOverlayOpen);
  }, []);

  useEffect(() => {
    const handleDesktopResize = () => {
      if (window.innerWidth >= 1280) {
        setMobileOpen(false);
        clearMobileMenuHistoryMarker();
      }
    };

    window.addEventListener('resize', handleDesktopResize);
    return () => window.removeEventListener('resize', handleDesktopResize);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    clearMobileMenuHistoryMarker();
    setUserMenuOpen(false);
    setCartOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMobileMenuViaHistory();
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
        <Link to="/" className="ks-navbar__brand" aria-label={t('pages.navbar.homeAria')}>
          <span className="ks-navbar__brand-icon" aria-hidden="true">
            <Sprout size={20} strokeWidth={2.2} />
          </span>
          <span>KisanSetu</span>
        </Link>

        <nav aria-label={t('pages.navbar.primaryAria')}>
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
                  aria-label={t('pages.navbar.cartAria').replace('{count}', String(cartCount))}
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
                  aria-label={t('pages.navbar.wishlistAria').replace('{count}', String(wishlistCount))}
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
                  aria-label={t('pages.navbar.notificationsAria').replace('{count}', String(unreadCount))}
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
                  aria-label={t('common.userMenu')}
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
                        <p className="ks-user-menu__role">{user?.role === 'farmer' ? t('common.farmer') : user?.role === 'bulk' ? t('common.bulkBuyer') : user?.role === 'admin' ? t('common.administrator') : t('common.customer')}</p>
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
                {t('common.login')}
              </Link>
              <Link to="/register" className="ks-navbar__cta-btn">
                {t('common.getStarted')}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="ks-navbar__toggle"
          onClick={() => {
            if (mobileOpen) {
              closeMobileMenuViaHistory();
            } else {
              setMobileOpen(true);
            }
          }}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={20} /> : <MoreVertical size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              className="ks-mobile-menu__backdrop"
              aria-label={t('common.closeMenu')}
              onClick={closeMobileMenuViaHistory}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            />
            <motion.aside
              id="mobile-navigation"
              className="ks-mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label={t('pages.navbar.mobileAria')}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="ks-mobile-menu__close-row">
                <button
                  type="button"
                  className="ks-mobile-menu__close"
                  onClick={closeMobileMenuViaHistory}
                  aria-label={t('common.closeMenu')}
                >
                  <X size={22} aria-hidden="true" />
                </button>
              </div>
              <div className="ks-mobile-menu__inner">
                <div className="ks-mobile-menu__language">
                  <LanguageSelector inMobileMenu />
                </div>

                {mobileDrawerView === 'register' ? (
                  <div className="ks-mobile-menu__register">
                    <button
                      type="button"
                      className="ks-mobile-menu__back"
                      onClick={() => setMobileDrawerView('menu')}
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                      <span>{t('common.back')}</span>
                    </button>
                    <p className="ks-mobile-menu__register-title">{t('auth.createYourAccount')}</p>
                    {[
                      { label: t('auth.roleFarmer'), to: '/register?role=farmer', icon: Sprout },
                      { label: t('auth.roleBulk'), to: '/register?role=bulk', icon: Building2 },
                      { label: t('auth.roleAdmin'), to: '/register?role=admin', icon: ShieldCheck },
                    ].map((choice) => {
                      const Icon = choice.icon;
                      return (
                        <Link
                          key={choice.to}
                          to={choice.to}
                          onClick={closeMobileMenu}
                          className="ks-mobile-menu__choice"
                        >
                          <Icon size={20} aria-hidden="true" />
                          <span>{choice.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    <ul className="ks-mobile-menu__links">
                      {[
                        { label: 'Home', to: '/', icon: Home },
                        { label: 'Marketplace', to: '/marketplace', icon: Store },
                        { label: 'Farm Tools', to: '/tools', icon: Wrench },
                        { label: 'Demand Intelligence', to: '/demand-intelligence', icon: BarChart2 },
                        { label: 'AI Insights', to: '/#ai-insights', icon: Bot },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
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
                              <Icon size={19} aria-hidden="true" />
                              <span>{item.label}</span>
                            </NavLink>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="ks-mobile-menu__account">
                      <Link
                        to="/login"
                        className="ks-mobile-menu__login"
                        onClick={closeMobileMenu}
                      >
                        <LogIn size={19} aria-hidden="true" />
                        <span>{t('common.login')}</span>
                      </Link>
                      <button
                        type="button"
                        className="ks-mobile-menu__create"
                        onClick={() => setMobileDrawerView('register')}
                      >
                        Create New Account
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
