import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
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
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'));
const SpecialFeatures = lazy(() => import('./pages/SpecialFeatures.jsx'));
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
                          <Routes>
                          <Route element={<MainLayout />}>
                            <Route path="/" element={<Home />} />
                            <Route path="/marketplace" element={lazyPage(Marketplace)} />
                            <Route path="/tools" element={lazyPage(SpecialFeatures)} />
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
                            <Route path="/farmer-dashboard" element={lazyPage(FarmerDashboard)} />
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

export default App;