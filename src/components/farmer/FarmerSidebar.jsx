import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Brain,
  Calculator,
  Handshake,
  ClipboardList,
  IndianRupee,
  LineChart,
  Boxes,
  LayoutDashboard,
  LogOut,
  Package,
  PlusCircle,
  Settings,
  ShoppingCart,
  Sprout,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const MENU_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'My Products', icon: Package },
  { id: 'add-product', label: 'Add Product', icon: PlusCircle },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'analytics', label: 'Sales Analytics', icon: BarChart3 },
  { id: 'earnings', label: 'Earnings', icon: IndianRupee },
  { id: 'ai-insights', label: 'AI Selling Assistant', icon: Brain },
  { id: 'market-intelligence', label: 'Market Intelligence & Profit', icon: LineChart },
  { id: 'smart-matching', label: 'Smart Buyer Matching', icon: Handshake },
  { id: 'rfq-inbox', label: 'RFQ Inbox', icon: ClipboardList },
  { id: 'profit-calculator', label: 'Profit Calculator', icon: Calculator },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function FarmerSidebar({
  activeTab,
  onSelectTab,
  unreadCount = 0,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const { t } = useLanguage();
  return (
    <>
      {mobileOpen && (
        <div
          className="ks-fd-overlay"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`ks-fd-sidebar ${mobileOpen ? 'ks-fd-sidebar--open' : ''}`}
        aria-label="Farmer Dashboard Navigation"
      >
        <div className="ks-fd-sidebar__top">
          <Link to="/" className="ks-fd-sidebar__brand">
            <span className="ks-fd-sidebar__brand-icon" aria-hidden="true">
              <Sprout size={18} />
            </span>
            <span>KisanSetu</span>
          </Link>

          <button
            type="button"
            className="ks-fd-sidebar__close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="ks-fd-sidebar__nav">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`ks-fd-nav-item ${isActive ? 'ks-fd-nav-item--active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.id === 'overview' ? t('common.home') : item.id === 'products' ? t('common.myProducts') : item.id === 'add-product' ? t('common.addProduct') : item.id === 'orders' ? t('common.ordersReceived') : item.id === 'inventory' ? 'Inventory' : item.id === 'analytics' ? t('common.analytics') : item.id === 'earnings' ? t('common.earnings') : item.id === 'notifications' ? t('common.notifications') : item.id === 'profile' ? t('common.profile') : item.id === 'settings' ? t('common.settings') : item.label}</span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="ks-fd-nav-badge">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="ks-fd-sidebar__footer">
          <button
            type="button"
            className="ks-fd-nav-item ks-fd-nav-item--logout"
            onClick={onLogout}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default FarmerSidebar;
