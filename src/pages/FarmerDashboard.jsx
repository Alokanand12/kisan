import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Boxes, CalendarDays, CheckCircle2, IndianRupee, Package, ShoppingCart, Sprout, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { getStorageItem, setStorageItem } from '../utils/storage';
import {
  exportFarmerSalesCsv,
  getFarmerAccountKey,
  getAllowedFarmerOrderStatuses,
  getFarmerOrders,
  getFarmerProducts,
  getMonthSales,
  getProductPerformance,
  ORDER_STORAGE_KEY,
} from '../utils/farmerDashboardData';
import FarmerSidebar from '../components/farmer/FarmerSidebar';
import FarmerHeader from '../components/farmer/FarmerHeader';
import StatsCard from '../components/farmer/StatsCard';
import SalesChart from '../components/farmer/SalesChart';
import ProductManagement from '../components/farmer/ProductManagement';
import AddProductForm from '../components/farmer/AddProductForm';
import OrdersTable from '../components/farmer/OrdersTable';
import EarningsPanel from '../components/farmer/EarningsPanel';
import InventoryPanel from '../components/farmer/InventoryPanel';
import ProfitCalculator from '../components/farmer/ProfitCalculator';
import NotificationPanel from '../components/farmer/NotificationPanel';
import FarmerProfile from '../components/farmer/FarmerProfile';
import FarmerDemandInsights from '../components/farmer/FarmerDemandInsights';
import FarmerMarketIntelligence from '../components/farmer/FarmerMarketIntelligence';
import SmartBuyerMatching from '../components/marketplace/SmartBuyerMatching';
import FarmerAIInsights from './FarmerAIInsights';
import FarmerRFQInbox from '../components/farmer/FarmerRFQInbox';
import './FarmerDashboard.css';
import { useLanguage } from '../context/LanguageContext';

const TAB_LABELS = {
  overview: 'Overview',
  products: 'My Products',
  'add-product': 'Add Product',
  orders: 'Orders',
  inventory: 'Inventory',
  analytics: 'Sales Analytics',
  earnings: 'Earnings',
  'ai-insights': 'AI Selling Assistant',
  'market-intelligence': 'Market Intelligence & Profit Analyzer',
  'smart-matching': 'Smart Buyer Matching',
  'rfq-inbox': 'RFQ Inbox',
  'profit-calculator': 'Profit Calculator',
  notifications: 'Notifications',
  profile: 'My Profile',
  settings: 'Settings',
};

const PERIOD_OPTIONS = [
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '365', label: 'Last 12 months' },
  { value: 'all', label: 'All time' },
];

function getFarmerNotificationsKey(accountKey) {
  return `kisansetu_farmer_notifications:${accountKey}`;
}

function isCancelled(order) {
  return String(order.status || '').toLowerCase() === 'cancelled';
}

function isDelivered(order) {
  return String(order.status || '').toLowerCase() === 'delivered';
}

function getChange(current, previous) {
  if (previous > 0) {
    const difference = ((current - previous) / previous) * 100;
    return {
      direction: difference > 0 ? 'up' : difference < 0 ? 'down' : 'neutral',
      label: `${difference > 0 ? '+' : ''}${difference.toFixed(0)}% vs previous month`,
    };
  }
  if (current > 0) return { direction: 'up', label: 'New activity this month' };
  return null;
}

function filterOrdersByPeriod(orders, period) {
  if (period === 'all') return orders;
  const days = Number(period);
  if (!Number.isFinite(days)) return orders;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  return orders.filter((order) => {
    const date = new Date(order.date);
    return !Number.isNaN(date.getTime()) && date >= start;
  });
}

function RecentActivity({ orders, products }) {
  const recentOrders = [...orders]
    .filter((order) => !isCancelled(order))
    .sort((left, right) => new Date(right.date || 0) - new Date(left.date || 0))
    .slice(0, 5);

  return (
    <section className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3>Recent activity</h3>
          <p className="ks-fd-muted">Updates drawn from your listings and marketplace orders.</p>
        </div>
      </div>
      {recentOrders.length === 0 ? (
        <div className="ks-fd-empty ks-fd-empty--compact">
          <CalendarDays size={23} aria-hidden="true" />
          <p>New order activity will appear here.</p>
        </div>
      ) : (
        <ul className="ks-fd-activity-list">
          {recentOrders.map((order) => (
            <li key={order.id}>
              <span className="ks-fd-activity-icon"><ShoppingCart size={16} aria-hidden="true" /></span>
              <span className="ks-fd-activity-copy">
                <strong>{order.productName}</strong>
                <small>{order.customerName} · {order.status}</small>
              </span>
              <time dateTime={order.date}>{order.date ? new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}</time>
            </li>
          ))}
        </ul>
      )}
      {products.length === 0 && (
        <p className="ks-fd-muted ks-fd-activity-footnote">You have no product listings linked to this account yet.</p>
      )}
    </section>
  );
}

function BestSellingProducts({ orders }) {
  const bestSellers = getProductPerformance(orders).slice(0, 5);
  return (
    <section className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3>Best-selling products</h3>
          <p className="ks-fd-muted">Ranked by quantities in your non-cancelled orders.</p>
        </div>
      </div>
      {bestSellers.length === 0 ? (
        <div className="ks-fd-empty ks-fd-empty--compact">
          <Package size={23} aria-hidden="true" />
          <p>Product performance will appear after an order.</p>
        </div>
      ) : (
        <ol className="ks-fd-best-sellers">
          {bestSellers.map((product, index) => (
            <li key={product.id}>
              <span className="ks-fd-best-sellers__rank">{String(index + 1).padStart(2, '0')}</span>
              <span><strong>{product.name}</strong><small>{product.quantity.toLocaleString('en-IN')} units sold</small></span>
              <b>₹{product.sales.toLocaleString('en-IN')}</b>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function FarmerDashboard() {
  const { t } = useLanguage();
  const { user, setUser, logout } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct, toggleAvailability, loading: productsLoading } = useProducts();
  const navigate = useNavigate();
  const { '*': tabSplat } = useParams();
  const accountKey = getFarmerAccountKey(user);
  const notificationKey = getFarmerNotificationsKey(accountKey);

  const requestedTab = tabSplat ? tabSplat.split('/')[0] : 'overview';
  const activeTab = Object.prototype.hasOwnProperty.call(TAB_LABELS, requestedTab)
    ? requestedTab
    : 'overview';
  const setActiveTab = useCallback(
    (tab) => {
      const targetTab = Object.prototype.hasOwnProperty.call(TAB_LABELS, tab) ? tab : 'overview';
      navigate(targetTab === 'overview' ? '/farmer-dashboard' : `/farmer-dashboard/${targetTab}`);
    },
    [navigate],
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [returnTab, setReturnTab] = useState('products');
  const productModalRef = useRef(null);
  const [overviewPeriod, setOverviewPeriod] = useState('30');
  const [chartRange, setChartRange] = useState('monthly');
  const [feedback, setFeedback] = useState(null);
  const [now] = useState(() => new Date());
  const [rawOrders, setRawOrders] = useState(() => {
    const savedOrders = getStorageItem(ORDER_STORAGE_KEY, []);
    return Array.isArray(savedOrders) ? savedOrders : [];
  });
  const [notifications, setNotifications] = useState(() => {
    const savedNotifications = getStorageItem(notificationKey, []);
    return Array.isArray(savedNotifications) ? savedNotifications : [];
  });

  const farmerProducts = useMemo(() => getFarmerProducts(products, user), [products, user]);
  const farmerOrders = useMemo(
    () => getFarmerOrders(rawOrders, farmerProducts, user),
    [rawOrders, farmerProducts, user],
  );
  const periodOrders = useMemo(
    () => filterOrdersByPeriod(farmerOrders, overviewPeriod),
    [farmerOrders, overviewPeriod],
  );
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const activeProductsCount = farmerProducts.filter(
    (product) => Number(product.quantity ?? 0) > 0 && product.status !== 'Out of Stock',
  ).length;
  const completedOrders = farmerOrders.filter(isDelivered);
  const totalEarnings = completedOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);
  const orderCount = periodOrders.filter((order) => !isCancelled(order)).length;
  const monthlySales = getMonthSales(farmerOrders, now.getFullYear(), now.getMonth());
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonthSales = getMonthSales(farmerOrders, previousMonth.getFullYear(), previousMonth.getMonth());
  const monthlySalesChange = getChange(monthlySales, previousMonthSales);
  const selectedTabLabel = TAB_LABELS[activeTab] || 'Overview';

  const refreshOrders = useCallback(() => {
    const storedOrders = getStorageItem(ORDER_STORAGE_KEY, []);
    setRawOrders(Array.isArray(storedOrders) ? storedOrders : []);
  }, []);

  useEffect(() => {
    window.addEventListener('kisansetu:orders-updated', refreshOrders);
    const handleStorage = (event) => {
      if (!event.key || event.key === ORDER_STORAGE_KEY) refreshOrders();
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('kisansetu:orders-updated', refreshOrders);
      window.removeEventListener('storage', handleStorage);
    };
  }, [refreshOrders]);

  useEffect(() => {
    setStorageItem(notificationKey, notifications);
  }, [notificationKey, notifications]);

  useEffect(() => {
    if (activeTab !== 'add-product') return undefined;
    productModalRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setEditingProduct(null);
        setActiveTab(returnTab);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, returnTab]);

  const openProductForm = (product = null) => {
    setReturnTab(activeTab === 'add-product' ? 'products' : activeTab);
    setEditingProduct(product);
    setActiveTab('add-product');
    setFeedback(null);
  };

  const closeProductForm = () => {
    setEditingProduct(null);
    setActiveTab(returnTab);
  };

  const handleSaveProduct = (payload) => {
    if (!user || !accountKey) {
      setFeedback({ type: 'error', message: 'Your farmer account could not be identified. Please sign in again.' });
      return;
    }

    const ownerMetadata = {
      ownerId: user.id || accountKey,
      ownerEmail: user.email || '',
      farmerName: user.fullName || user.name || user.farmName || 'Farmer',
    };

    if (editingProduct) {
      if (!farmerProducts.some((product) => String(product.id) === String(editingProduct.id))) {
        setFeedback({ type: 'error', message: 'This product is not owned by the current farmer account.' });
        closeProductForm();
        return;
      }
      updateProduct(editingProduct.id, {
        ...payload,
        ...ownerMetadata,
        status: Number(payload.quantity) === 0 ? 'Out of Stock' : 'Active',
      });
      setFeedback({ type: 'success', message: 'Product updated successfully.' });
    } else {
      addProduct({
        ...payload,
        ...ownerMetadata,
        status: Number(payload.quantity) === 0 ? 'Out of Stock' : 'Active',
      });
      setFeedback({ type: 'success', message: 'Product added to your marketplace listings.' });
    }
    setEditingProduct(null);
    setActiveTab('products');
  };

  const handleDeleteProduct = (productId) => {
    const product = farmerProducts.find((item) => String(item.id) === String(productId));
    if (!product) {
      setFeedback({ type: 'error', message: 'This product is not owned by the current farmer account.' });
      return;
    }
    if (!window.confirm(`Delete "${product.name}" from your listings?`)) return;
    deleteProduct(productId);
    setFeedback({ type: 'success', message: 'Product removed from your listings.' });
  };

  const handleToggleAvailability = (productId) => {
    const product = farmerProducts.find((item) => String(item.id) === String(productId));
    if (!product) {
      setFeedback({ type: 'error', message: 'This product is not owned by the current farmer account.' });
      return;
    }
    if (Number(product.quantity || 0) <= 0 && product.status === 'Out of Stock') {
      setFeedback({ type: 'error', message: 'Add stock in Inventory before making this product available.' });
      return;
    }
    toggleAvailability(productId);
  };

  const handleUpdateStock = (product, quantity) => {
    if (!farmerProducts.some((item) => String(item.id) === String(product.id))) {
      setFeedback({ type: 'error', message: 'This product is not owned by the current farmer account.' });
      return;
    }
    updateProduct(product.id, {
      quantity,
      status: quantity === 0 ? 'Out of Stock' : 'Active',
    });
    setFeedback({ type: 'success', message: `${product.name} stock updated.` });
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    const farmerOrder = farmerOrders.find((order) => String(order.id) === String(orderId));
    const allowed = getAllowedFarmerOrderStatuses(farmerOrder?.status);
    if (!farmerOrder || !allowed.includes(newStatus)) {
      setFeedback({ type: 'error', message: 'That status change is not available for this order.' });
      return;
    }
    const nextOrders = rawOrders.map((order) =>
      String(order.id) === String(orderId)
        ? { ...order, status: newStatus, updatedAt: new Date().toISOString() }
        : order,
    );
    if (!setStorageItem(ORDER_STORAGE_KEY, nextOrders)) {
      setFeedback({ type: 'error', message: 'Order status could not be saved to local storage.' });
      return;
    }
    setRawOrders(nextOrders);
    window.dispatchEvent(new CustomEvent('kisansetu:orders-updated'));
    setFeedback({ type: 'success', message: `Order ${orderId} updated to ${newStatus}.` });
  };

  const handleMarkRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) => notification.id === id ? { ...notification, read: true } : notification),
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((previous) => previous.map((notification) => ({ ...notification, read: true })));
  };

  const handleSaveProfile = (updatedFields) => {
    const nextUser = {
      ...(user || {}),
      ...updatedFields,
      farmerNameAliases: [...new Set([
        ...(Array.isArray(user?.farmerNameAliases) ? user.farmerNameAliases : []),
        user?.fullName,
        user?.name,
        user?.farmName,
      ].filter(Boolean))],
      farmerEmailAliases: [...new Set([
        ...(Array.isArray(user?.farmerEmailAliases) ? user.farmerEmailAliases : []),
        user?.email,
      ].filter(Boolean))],
      role: 'farmer',
    };
    const saved = setStorageItem('kisansetu_user', nextUser);
    const demoUsers = getStorageItem('kisansetu_demo_users', null);
    let demoUsersSaved = false;
    if (Array.isArray(demoUsers) && user) {
      let foundUser = false;
      const nextDemoUsers = demoUsers.map((demoUser) => {
        const matchesUser = user.id
          ? String(demoUser.id) === String(user.id)
          : String(demoUser.email || '').trim().toLowerCase() === String(user.email || '').trim().toLowerCase();
        if (!matchesUser) return demoUser;
        foundUser = true;
        return { ...demoUser, ...nextUser };
      });
      demoUsersSaved = foundUser && setStorageItem('kisansetu_demo_users', nextDemoUsers);
    }
    setUser(nextUser);
    const profileSaved = saved && demoUsersSaved;
    setFeedback(profileSaved
      ? { type: 'success', message: 'Farmer profile updated.' }
      : { type: 'error', message: 'Profile changes could not be saved to local storage.' });
    return profileSaved;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const selectTab = (tab) => {
    if (tab === 'add-product') {
      openProductForm();
    } else {
      setEditingProduct(null);
      setActiveTab(tab);
    }
    setMobileOpen(false);
    setFeedback(null);
  };

  const renderActiveContent = () => {
    if (productsLoading) {
      return <div className="ks-fd-loading" role="status"><span className="ks-fd-spinner" /> Loading your farm data…</div>;
    }

    if (activeTab === 'overview') {
      return (
        <>
          <section className="ks-fd-welcome">
            <div className="ks-fd-welcome__copy">
              <span className="ks-fd-eyebrow"><Sprout size={15} aria-hidden="true" /> {t('pages.farmer.overview')}</span>
              <h1>{t('pages.farmer.welcome').replace('{name}', user?.fullName || user?.name || t('common.farmer'))}</h1>
              <p>{t('pages.farmer.happening').replace('{farm}', user?.farmName || 'your farm')}</p>
            </div>
            <div className="ks-fd-welcome__actions">
              <label className="ks-fd-period-select">
                <CalendarDays size={16} aria-hidden="true" />
                <span className="ks-fd-sr-only">{t('pages.farmer.dateFilter')}</span>
                <select value={overviewPeriod} onChange={(event) => setOverviewPeriod(event.target.value)}>
                  {PERIOD_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
              <button type="button" className="ks-fd-button ks-fd-button--primary" onClick={() => openProductForm()}>
                <Package size={16} aria-hidden="true" /> {t('pages.farmer.addProduct')}
              </button>
            </div>
          </section>

          <div className="ks-fd-stats-grid">
            <StatsCard
              title={t('pages.farmer.totalEarnings')}
              value={`₹${totalEarnings.toLocaleString('en-IN')}`}
              subtitle={t('pages.farmer.deliveredItems')}
              icon={IndianRupee}
              accent
            />
            <StatsCard
              title={t('pages.farmer.totalOrders')}
              value={orderCount.toLocaleString('en-IN')}
              subtitle={`${PERIOD_OPTIONS.find((option) => option.value === overviewPeriod)?.label || 'Selected period'}`}
              icon={ShoppingCart}
            />
            <StatsCard
              title={t('pages.farmer.activeProducts')}
              value={activeProductsCount.toLocaleString('en-IN')}
              subtitle={t('pages.farmer.ownedListings').replace('{count}', String(farmerProducts.length))}
              icon={CheckCircle2}
            />
            <StatsCard
              title={t('pages.farmer.monthlySales')}
              value={`₹${monthlySales.toLocaleString('en-IN')}`}
              subtitle={t('pages.farmer.nonCancelled')}
              icon={TrendingUp}
              change={monthlySalesChange}
            />
          </div>

          <SalesChart
            orders={farmerOrders}
            range={chartRange}
            onRangeChange={setChartRange}
            farmerName={user?.fullName || user?.name || 'farmer'}
          />

          <FarmerDemandInsights
            products={farmerProducts}
            orders={farmerOrders}
            onOpenForecast={() => navigate('/demand-intelligence')}
          />

          <div className="ks-fd-overview-grid">
            <RecentActivity orders={farmerOrders} products={farmerProducts} />
            <BestSellingProducts orders={farmerOrders} />
          </div>

          <OrdersTable
            orders={[...periodOrders].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 5)}
            onUpdateStatus={handleUpdateOrderStatus}
            title="Recent incoming orders"
          />
        </>
      );
    }

    if (activeTab === 'products') {
      return (
        <ProductManagement
          products={farmerProducts}
          onEdit={openProductForm}
          onDelete={handleDeleteProduct}
          onToggleAvailability={handleToggleAvailability}
          onAddNew={() => openProductForm()}
        />
      );
    }

    if (activeTab === 'orders') {
      return <OrdersTable orders={farmerOrders} onUpdateStatus={handleUpdateOrderStatus} onExport={() => exportFarmerSalesCsv(farmerOrders, user?.fullName || 'farmer')} />;
    }

    if (activeTab === 'inventory') {
      return <InventoryPanel products={farmerProducts} onUpdateStock={handleUpdateStock} />;
    }

    if (activeTab === 'analytics') {
      return <SalesChart orders={farmerOrders} range={chartRange} onRangeChange={setChartRange} farmerName={user?.fullName || 'farmer'} />;
    }

    if (activeTab === 'earnings') {
      return <EarningsPanel totalEarnings={totalEarnings} orders={farmerOrders} products={farmerProducts} />;
    }

    if (activeTab === 'ai-insights') {
      return <FarmerAIInsights farmerId={accountKey} farmerProducts={farmerProducts} />;
    }

    if (activeTab === 'market-intelligence') {
      return (
        <FarmerMarketIntelligence
          key={accountKey}
          farmerId={accountKey}
          catalogProducts={products}
          farmerProducts={farmerProducts}
        />
      );
    }

    if (activeTab === 'smart-matching') {
      return <SmartBuyerMatching onAddProduct={() => openProductForm()} />;
    }
    if (activeTab === 'rfq-inbox') return <FarmerRFQInbox />;

    if (activeTab === 'profit-calculator') return <ProfitCalculator />;

    if (activeTab === 'notifications') {
      return (
        <NotificationPanel
          notifications={notifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />
      );
    }

    if (activeTab === 'profile') {
      return <FarmerProfile key={accountKey} user={user} onSaveProfile={handleSaveProfile} />;
    }

    if (activeTab === 'settings') {
      return (
        <section className="ks-fd-panel">
          <div className="ks-fd-panel__header">
            <div><h3>Dashboard settings</h3><p className="ks-fd-muted">Frontend demo data is stored in this browser.</p></div>
          </div>
          <div className="ks-fd-settings-note">
            <Boxes size={20} aria-hidden="true" />
            <p>Your listings, inventory, profile and farmer notifications are scoped to this signed-in demo account. Marketplace products and buyer orders continue to use their existing shared local storage records.</p>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="ks-fd-shell">
      <FarmerSidebar
        activeTab={activeTab}
        onSelectTab={selectTab}
        unreadCount={unreadCount}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="ks-fd-main">
        <FarmerHeader
          farmerName={user?.fullName || user?.name}
          farmName={user?.farmName}
          avatar={user?.avatar}
          breadcrumb={selectedTabLabel}
          unreadCount={unreadCount}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenNotifications={() => setActiveTab('notifications')}
          onOpenProfile={() => setActiveTab('profile')}
          onOpenSettings={() => setActiveTab('settings')}
          onLogout={handleLogout}
        />

        <motion.main
          key={activeTab}
          className="ks-fd-content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          {feedback && (
            <div className={`ks-fd-feedback ks-fd-feedback--${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>
              <span>{feedback.message}</span>
              <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss message">×</button>
            </div>
          )}
          {renderActiveContent()}
        </motion.main>

        {activeTab === 'add-product' && (
          <div className="ks-fd-modal-backdrop ks-fd-product-modal-backdrop">
            <section ref={productModalRef} tabIndex={-1} className="ks-fd-modal ks-fd-modal--wide" role="dialog" aria-modal="true" aria-labelledby="farmer-product-form-title">
              <AddProductForm
                editingProduct={editingProduct}
                farmerName={user?.fullName || user?.name}
                onSave={handleSaveProduct}
                onCancel={closeProductForm}
              />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default FarmerDashboard;
