import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import CustomerSidebar from '../components/customer/CustomerSidebar';
import CustomerHeader from '../components/customer/CustomerHeader';
import CustomerOverview from '../pages/customer/CustomerOverview';
import CustomerOrders from '../pages/customer/CustomerOrders';
import OrderTracking from '../pages/customer/OrderTracking';
import CustomerCart from '../pages/customer/CustomerCart';
import Wishlist from '../pages/customer/Wishlist';
import SavedAddresses from '../pages/customer/SavedAddresses';
import Recommendations from '../pages/customer/Recommendations';
import CustomerNotifications from '../pages/customer/CustomerNotifications';
import CustomerProfile from '../pages/customer/CustomerProfile';
import CustomerSettings from '../pages/customer/CustomerSettings';
import CustomerSpendingAnalytics from '../pages/customer/CustomerSpendingAnalytics';
import CustomerRecentlyViewed from '../pages/customer/CustomerRecentlyViewed';
import CustomerReviews from '../pages/customer/CustomerReviews';
import CustomerHelp from '../pages/customer/CustomerHelp';
import SmartBuyerMatching from '../components/marketplace/SmartBuyerMatching';
import FpoProcurementDashboard from '../components/customer/FpoProcurementDashboard';
import BulkRFQWorkspace from '../components/customer/BulkRFQWorkspace';
import './CustomerDashboard.css';

function BulkProcurementRoute() {
  const { user } = useAuth();
  return user?.role === 'bulk'
    ? <FpoProcurementDashboard />
    : <Navigate to="/customer-dashboard/overview" replace />;
}

function BulkRequirementRoute() {
  const { user } = useAuth();
  return user?.role === 'bulk'
    ? <BulkRFQWorkspace />
    : <Navigate to="/customer-dashboard/overview" replace />;
}

function CustomerDashboardRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="/customer-dashboard/overview" replace />} />
      <Route path="overview" element={<CustomerOverview />} />
      <Route path="orders" element={<CustomerOrders />} />
      <Route path="track" element={<OrderTracking />} />
      <Route path="tracking" element={<Navigate to="/customer-dashboard/track" replace />} />
      <Route path="cart" element={<CustomerCart />} />
      <Route path="wishlist" element={<Wishlist />} />
      <Route path="addresses" element={<SavedAddresses />} />
      <Route path="recommendations" element={<Recommendations />} />
      <Route path="smart-matching" element={<SmartBuyerMatching />} />
      <Route path="fpo-procurement" element={<BulkProcurementRoute />} />
      <Route path="post-requirement" element={<BulkRequirementRoute />} />
      <Route path="spending" element={<CustomerSpendingAnalytics />} />
      <Route path="recently-viewed" element={<CustomerRecentlyViewed />} />
      <Route path="reviews" element={<CustomerReviews />} />
      <Route path="help" element={<CustomerHelp />} />
      <Route path="notifications" element={<CustomerNotifications />} />
      <Route path="profile" element={<CustomerProfile />} />
      <Route path="settings" element={<CustomerSettings />} />
      <Route path="*" element={<Navigate to="/customer-dashboard/overview" replace />} />
    </Routes>
  );
}

export default function CustomerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleToggleSidebar = (isOpen) => {
    setSidebarOpen(typeof isOpen === 'boolean' ? isOpen : (previous) => !previous);
  };

  return (
    <div className={`customer-dashboard ks-cd-shell ${sidebarOpen ? 'ks-cd-shell--nav-open' : ''}`}>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            type="button"
            className="ks-cd-overlay"
            aria-label="Close navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
      <CustomerSidebar onToggle={handleToggleSidebar} isOpen={sidebarOpen} />
      <div className="main-content ks-cd-main">
        <CustomerHeader onToggleSidebar={handleToggleSidebar} />
        <main className="page-container ks-cd-content">
          <CustomerDashboardRoutes />
        </main>
      </div>
    </div>
  );
}
