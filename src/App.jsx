import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { ProductProvider } from './context/ProductContext';
import { ReviewProvider } from './context/ReviewContext';
import { WishlistProvider } from './context/WishlistContext';
import { AddressProvider } from './context/AddressContext';
import { NotificationProvider } from './context/NotificationContext';
import { AdminProvider } from './context/AdminContext';
import { LogisticsProvider } from './context/LogisticsContext';
import { ThemeProvider } from './context/ThemeContext';
import { DemandForecastProvider } from './context/DemandForecastContext';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/admin/AdminLayout';
import LogisticsLayout from './components/logistics/LogisticsLayout';
import { ProtectedRoute, PublicRoute } from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PageNotFound from './components/common/PageNotFound';
import { LoadingState } from './components/common/LoadingState';

const Marketplace = lazy(() => import('./pages/Marketplace.jsx'));
const ProductDetails = lazy(() => import('./components/product/ProductDetails.jsx'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard.jsx'));
const FarmerDashboard = lazy(() => import('./pages/FarmerDashboard.jsx'));
const FpoDashboard = lazy(() => import('./pages/FpoDashboard.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'));
const SpecialFeatures = lazy(() => import('./pages/SpecialFeatures.jsx'));
const Impact = lazy(() => import('./pages/Impact.jsx'));
const Trust = lazy(() => import('./pages/Trust.jsx'));
const WhyKisanSetu = lazy(() => import('./pages/WhyKisanSetu.jsx'));
const ProductTraceability = lazy(() => import('./pages/ProductTraceability.jsx'));
const AdminDashboard = lazy(() => import('./components/admin/pages/AdminDashboard.jsx'));
const LogisticsDashboard = lazy(() => import('./components/logistics/pages/LogisticsDashboard.jsx'));
const AllShipments = lazy(() => import('./components/logistics/pages/AllShipments.jsx'));
const PendingAssignment = lazy(() => import('./components/logistics/pages/PendingAssignment.jsx'));
const ActiveDeliveries = lazy(() => import('./components/logistics/pages/ActiveDeliveries.jsx'));
const CompletedDeliveries = lazy(() => import('./components/logistics/pages/CompletedDeliveries.jsx'));
const CancelledDeliveries = lazy(() => import('./components/logistics/pages/CancelledDeliveries.jsx'));
const DeliveryPartners = lazy(() => import('./components/logistics/pages/DeliveryPartners.jsx'));
const DeliveryAnalytics = lazy(() => import('./components/logistics/pages/DeliveryAnalytics.jsx'));
const LogisticsNotifications = lazy(() => import('./components/logistics/pages/LogisticsNotifications.jsx'));
const LogisticsSettings = lazy(() => import('./components/logistics/pages/LogisticsSettings.jsx'));
const LogisticsAIInsights = lazy(() => import('./pages/LogisticsAIInsights.jsx'));
const FarmerAIInsights = lazy(() => import('./pages/FarmerAIInsights.jsx'));
const DemandIntelligenceDashboard = lazy(() => import('./pages/AI/DemandForecast.jsx'));
const DispatchManagement = lazyNamed(() => import('./components/logistics/pages/LogisticsTools.jsx'), 'DispatchManagement');
const RouteManagement = lazyNamed(() => import('./components/logistics/pages/LogisticsTools.jsx'), 'RouteManagement');
const ShipmentDetailsPage = lazyNamed(() => import('./components/logistics/pages/LogisticsTools.jsx'), 'ShipmentDetailsPage');
const ShippingCostCalculator = lazyNamed(() => import('./components/logistics/pages/LogisticsTools.jsx'), 'ShippingCostCalculator');
const AdminUsers = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminUsers');
const AdminFarmers = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminFarmers');
const AdminCustomers = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminCustomers');
const AdminProducts = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminProducts');
const AdminCategories = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminCategories');
const AdminOrders = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminOrders');
const AdminReviews = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminReviews');
const AdminAnalytics = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminAnalytics');
const AdminPayments = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminPayments');
const AdminReports = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminReports');
const AdminActivityLogs = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminActivityLogs');
const AdminNotifications = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminNotifications');
const AdminSettings = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminSettings');
const AdminHelp = lazyNamed(() => import('./components/admin/pages/AdminWorkspacePages.jsx'), 'AdminHelp');
const AdminAIInsights = lazy(() => import('./pages/AdminAIInsights.jsx'));

function lazyNamed(importer, exportName) {
  return lazy(() => importer().then((module) => ({ default: module[exportName] })));
}

function lazyPage(Component) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Component />
    </Suspense>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ProductProvider>
            <ReviewProvider>
            <CartProvider>
              <WishlistProvider>
                <AddressProvider>
                  <NotificationProvider>
                    <AdminProvider>
                      <LogisticsProvider>
                        <DemandForecastProvider>
                          <ErrorBoundary>
                            <BrowserRouter>
                          <RouteTitle />
                          <Routes>
                          <Route element={<MainLayout />}>
                            <Route path="/" element={<Home />} />
                            <Route path="/marketplace" element={lazyPage(Marketplace)} />
                            <Route path="/tools" element={lazyPage(SpecialFeatures)} />
                            <Route path="/impact" element={lazyPage(Impact)} />
                            <Route path="/trust" element={lazyPage(Trust)} />
                            <Route path="/why-kisansetu" element={lazyPage(WhyKisanSetu)} />
                            <Route path="/demand-intelligence" element={lazyPage(DemandIntelligenceDashboard)} />
                            <Route path="/traceability/:traceabilityId" element={lazyPage(ProductTraceability)} />
                            <Route path="/product/:id" element={lazyPage(ProductDetails)} />
                            <Route element={<PublicRoute />}>
                              <Route path="/login" element={<Login />} />
                              <Route path="/register" element={<Register />} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['customer', 'bulk']} />}>
                              <Route path="/checkout" element={lazyPage(Checkout)} />
                              <Route path="/order-confirmation" element={lazyPage(OrderConfirmation)} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['farmer']} />}>
                              <Route path="/farmer/ai-insights" element={lazyPage(FarmerAIInsights)} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                              <Route element={<AdminLayout />}>
                                <Route path="/admin" element={lazyPage(AdminDashboard)} />
                                <Route path="/admin/users" element={lazyPage(AdminUsers)} />
                                <Route path="/admin/farmers" element={lazyPage(AdminFarmers)} />
                                <Route path="/admin/customers" element={lazyPage(AdminCustomers)} />
                                <Route path="/admin/products" element={lazyPage(AdminProducts)} />
                                <Route path="/admin/categories" element={lazyPage(AdminCategories)} />
                                <Route path="/admin/orders" element={lazyPage(AdminOrders)} />
                                <Route path="/admin/reviews" element={lazyPage(AdminReviews)} />
                                <Route path="/admin/analytics" element={lazyPage(AdminAnalytics)} />
                                <Route path="/admin/payments" element={lazyPage(AdminPayments)} />
                                <Route path="/admin/reports" element={lazyPage(AdminReports)} />
                                <Route path="/admin/activity" element={lazyPage(AdminActivityLogs)} />
                                <Route path="/admin/notifications" element={lazyPage(AdminNotifications)} />
                                <Route path="/admin/settings" element={lazyPage(AdminSettings)} />
                                <Route path="/admin/help" element={lazyPage(AdminHelp)} />
                                <Route path="/admin/ai-insights" element={lazyPage(AdminAIInsights)} />
                              </Route>
                              <Route element={<LogisticsLayout />}>
                                <Route path="/admin/logistics" element={lazyPage(LogisticsDashboard)} />
                                <Route path="/admin/logistics/shipments" element={lazyPage(AllShipments)} />
                                <Route path="/admin/logistics/shipments/:id" element={lazyPage(ShipmentDetailsPage)} />
                                <Route path="/admin/logistics/pending" element={lazyPage(PendingAssignment)} />
                                <Route path="/admin/logistics/dispatch" element={lazyPage(DispatchManagement)} />
                                <Route path="/admin/logistics/routes" element={lazyPage(RouteManagement)} />
                                <Route path="/admin/logistics/shipping-calculator" element={lazyPage(ShippingCostCalculator)} />
                                <Route path="/admin/logistics/active" element={lazyPage(ActiveDeliveries)} />
                                <Route path="/admin/logistics/completed" element={lazyPage(CompletedDeliveries)} />
                                <Route path="/admin/logistics/cancelled" element={lazyPage(CancelledDeliveries)} />
                                <Route path="/admin/logistics/partners" element={lazyPage(DeliveryPartners)} />
                                <Route path="/admin/logistics/analytics" element={lazyPage(DeliveryAnalytics)} />
                                <Route path="/admin/logistics/notifications" element={lazyPage(LogisticsNotifications)} />
                                <Route path="/admin/logistics/settings" element={lazyPage(LogisticsSettings)} />
                                <Route path="/admin/logistics/ai-insights" element={lazyPage(LogisticsAIInsights)} />
                              </Route>
                            </Route>
                          </Route>
                          <Route element={<ProtectedRoute allowedRoles={['customer', 'bulk']} />}>
                            <Route path="/customer-dashboard/*" element={lazyPage(CustomerDashboard)} />
                          </Route>
                          <Route element={<ProtectedRoute allowedRoles={['farmer']} />}>
                            <Route path="/farmer-dashboard/*" element={lazyPage(FarmerDashboard)} />
                          </Route>
                          <Route element={<ProtectedRoute allowedRoles={['fpo']} />}>
                            <Route path="/fpo-dashboard" element={lazyPage(FpoDashboard)} />
                          </Route>
                          <Route path="*" element={<PageNotFound />} />
                          </Routes>
                            </BrowserRouter>
                          </ErrorBoundary>
                        </DemandForecastProvider>
                      </LogisticsProvider>
                    </AdminProvider>
                  </NotificationProvider>
                </AddressProvider>
              </WishlistProvider>
            </CartProvider>
            </ReviewProvider>
          </ProductProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

function RouteTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const exactTitles = {
      '/': 'Home',
      '/marketplace': 'Marketplace',
      '/tools': 'Special Features',
      '/impact': 'Impact',
      '/trust': 'Trust',
      '/why-kisansetu': 'Why KisanSetu',
      '/demand-intelligence': 'Demand Intelligence',
      '/login': 'Login',
      '/register': 'Register',
      '/checkout': 'Checkout',
      '/order-confirmation': 'Order Confirmation',
      '/farmer-dashboard': 'Farmer Dashboard',
      '/farmer-dashboard/overview': 'Farmer Overview',
      '/farmer-dashboard/products': 'Farmer Products',
      '/farmer-dashboard/add-product': 'Add Farmer Product',
      '/farmer-dashboard/orders': 'Farmer Orders',
      '/farmer-dashboard/inventory': 'Farmer Inventory',
      '/farmer-dashboard/analytics': 'Farmer Analytics',
      '/farmer-dashboard/earnings': 'Farmer Earnings',
      '/farmer-dashboard/ai-insights': 'Farmer AI Selling Assistant',
      '/farmer-dashboard/market-intelligence': 'Farmer Market Intelligence',
      '/farmer-dashboard/smart-matching': 'Farmer Smart Buyer Matching',
      '/farmer-dashboard/rfq-inbox': 'Farmer RFQ Inbox',
      '/farmer-dashboard/profit-calculator': 'Farmer Profit Calculator',
      '/farmer-dashboard/notifications': 'Farmer Notifications',
      '/farmer-dashboard/profile': 'Farmer Profile',
      '/farmer-dashboard/settings': 'Farmer Settings',
      '/farmer/ai-insights': 'Farmer AI Insights',
      '/customer-dashboard': 'Customer Dashboard',
      '/customer-dashboard/overview': 'Customer Overview',
      '/customer-dashboard/orders': 'Customer Orders',
      '/customer-dashboard/track': 'Customer Order Tracking',
      '/customer-dashboard/tracking': 'Customer Order Tracking',
      '/customer-dashboard/cart': 'Customer Cart',
      '/customer-dashboard/wishlist': 'Customer Wishlist',
      '/customer-dashboard/addresses': 'Customer Saved Addresses',
      '/customer-dashboard/recommendations': 'Customer Recommendations',
      '/customer-dashboard/smart-matching': 'Customer Smart Buyer Matching',
      '/customer-dashboard/fpo-procurement': 'FPO & Bulk Procurement',
      '/customer-dashboard/post-requirement': 'Post Bulk Requirement',
      '/customer-dashboard/spending': 'Customer Spending Analytics',
      '/customer-dashboard/recently-viewed': 'Customer Recently Viewed',
      '/customer-dashboard/reviews': 'Customer Reviews',
      '/customer-dashboard/help': 'Customer Help',
      '/customer-dashboard/notifications': 'Customer Notifications',
      '/customer-dashboard/profile': 'Customer Profile',
      '/customer-dashboard/settings': 'Customer Settings',
      '/fpo-dashboard': 'FPO Dashboard',
      '/admin': 'Admin Dashboard',
      '/admin/users': 'Admin Users',
      '/admin/farmers': 'Admin Farmers',
      '/admin/customers': 'Admin Customers',
      '/admin/products': 'Admin Products',
      '/admin/categories': 'Admin Categories',
      '/admin/orders': 'Admin Orders',
      '/admin/reviews': 'Admin Reviews',
      '/admin/analytics': 'Admin Analytics',
      '/admin/payments': 'Admin Payments',
      '/admin/reports': 'Admin Reports',
      '/admin/activity': 'Admin Activity',
      '/admin/notifications': 'Admin Notifications',
      '/admin/settings': 'Admin Settings',
      '/admin/help': 'Admin Help',
      '/admin/ai-insights': 'Admin AI Insights',
      '/admin/logistics': 'Logistics Dashboard',
      '/admin/logistics/shipments': 'All Shipments',
      '/admin/logistics/pending': 'Pending Assignments',
      '/admin/logistics/dispatch': 'Dispatch Management',
      '/admin/logistics/routes': 'Route Management',
      '/admin/logistics/shipping-calculator': 'Shipping Cost Calculator',
      '/admin/logistics/active': 'Active Deliveries',
      '/admin/logistics/completed': 'Completed Deliveries',
      '/admin/logistics/cancelled': 'Cancelled Deliveries',
      '/admin/logistics/partners': 'Delivery Partners',
      '/admin/logistics/analytics': 'Delivery Analytics',
      '/admin/logistics/notifications': 'Logistics Notifications',
      '/admin/logistics/settings': 'Logistics Settings',
      '/admin/logistics/ai-insights': 'Logistics AI Insights',
    };
    let label = exactTitles[pathname];
    if (!label && pathname.startsWith('/product/')) label = 'Product Details';
    if (!label && pathname.startsWith('/traceability/')) label = 'Product Traceability';
    if (!label && pathname.startsWith('/admin/logistics/shipments/')) label = 'Shipment Details';
    if (!label && pathname.startsWith('/farmer-dashboard/')) label = 'Farmer Dashboard';
    if (!label && pathname.startsWith('/customer-dashboard/')) label = 'Customer Dashboard';
    if (!label && pathname.startsWith('/admin/logistics/')) label = 'Logistics';
    if (!label && pathname.startsWith('/admin/')) label = 'Admin';
    if (!label) label = 'Page Not Found';
    document.title = `${label} | KisanSetu`;
  }, [pathname]);
  return null;
}

export default App;