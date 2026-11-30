import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/admin/AdminLayout';
import LogisticsLayout from './components/logistics/LogisticsLayout';
import { ProtectedRoute, PublicRoute } from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

import Home from './pages/Home';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import ProductDetails from './components/product/ProductDetails';
import FarmerDashboard from './pages/FarmerDashboard';
import PageNotFound from './components/common/PageNotFound';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import LogisticsDashboard from './components/logistics/pages/LogisticsDashboard';
import AllShipments from './components/logistics/pages/AllShipments';
import PendingAssignment from './components/logistics/pages/PendingAssignment';
import ActiveDeliveries from './components/logistics/pages/ActiveDeliveries';
import CompletedDeliveries from './components/logistics/pages/CompletedDeliveries';
import CancelledDeliveries from './components/logistics/pages/CancelledDeliveries';
import DeliveryPartners from './components/logistics/pages/DeliveryPartners';
import DeliveryAnalytics from './components/logistics/pages/DeliveryAnalytics';
import LogisticsNotifications from './components/logistics/pages/LogisticsNotifications';
import LogisticsSettings from './components/logistics/pages/LogisticsSettings';
import AdminDashboard from './components/admin/pages/AdminDashboard';
import AdminUsers from './components/admin/pages/AdminUsers';
import AdminFarmers from './components/admin/pages/AdminFarmers';
import AdminCustomers from './components/admin/pages/AdminCustomers';
import AdminProducts from './components/admin/pages/AdminProducts';
import AdminCategories from './components/admin/pages/AdminCategories';
import AdminOrders from './components/admin/pages/AdminOrders';
import AdminReviews from './components/admin/pages/AdminReviews';
import AdminAnalytics from './components/admin/pages/AdminAnalytics';
import AdminNotifications from './components/admin/pages/AdminNotifications';
import AdminSettings from './components/admin/pages/AdminSettings';
import AdminAIInsights from './pages/AdminAIInsights';
import LogisticsAIInsights from './pages/LogisticsAIInsights';
import FarmerAIInsights from './pages/FarmerAIInsights';

function DashboardPlaceholder({ title }) {
  return (
    <section style={{ padding: '2rem 0' }}>
      <h1>{title}</h1>
      <p>Dashboard placeholder. This will be built in the next step.</p>
    </section>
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
                        <ErrorBoundary>
                          <BrowserRouter>
                          <Routes>
                          <Route element={<MainLayout />}>
                            <Route path="/" element={<Home />} />
                            <Route path="/marketplace" element={<Marketplace />} />
                            <Route path="/product/:id" element={<ProductDetails />} />
                            <Route element={<PublicRoute />}>
                              <Route path="/login" element={<Login />} />
                              <Route path="/register" element={<Register />} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['customer', 'bulk']} />}>
                              <Route path="/checkout" element={<Checkout />} />
                              <Route path="/order-confirmation" element={<OrderConfirmation />} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['farmer']} />}>
                              <Route path="/farmer/ai-insights" element={<FarmerAIInsights />} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                              <Route element={<AdminLayout />}>
                                <Route path="/admin" element={<AdminDashboard />} />
                                <Route path="/admin/users" element={<AdminUsers />} />
                                <Route path="/admin/farmers" element={<AdminFarmers />} />
                                <Route path="/admin/customers" element={<AdminCustomers />} />
                                <Route path="/admin/products" element={<AdminProducts />} />
                                <Route path="/admin/categories" element={<AdminCategories />} />
                                <Route path="/admin/orders" element={<AdminOrders />} />
                                <Route path="/admin/reviews" element={<AdminReviews />} />
                                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                                <Route path="/admin/notifications" element={<AdminNotifications />} />
                                <Route path="/admin/settings" element={<AdminSettings />} />
                                <Route path="/admin/ai-insights" element={<AdminAIInsights />} />
                              </Route>
                              <Route element={<LogisticsLayout />}>
                                <Route path="/admin/logistics" element={<LogisticsDashboard />} />
                                <Route path="/admin/logistics/shipments" element={<AllShipments />} />
                                <Route path="/admin/logistics/pending" element={<PendingAssignment />} />
                                <Route path="/admin/logistics/active" element={<ActiveDeliveries />} />
                                <Route path="/admin/logistics/completed" element={<CompletedDeliveries />} />
                                <Route path="/admin/logistics/cancelled" element={<CancelledDeliveries />} />
                                <Route path="/admin/logistics/partners" element={<DeliveryPartners />} />
                                <Route path="/admin/logistics/analytics" element={<DeliveryAnalytics />} />
                                <Route path="/admin/logistics/notifications" element={<LogisticsNotifications />} />
                                <Route path="/admin/logistics/settings" element={<LogisticsSettings />} />
                                <Route path="/admin/logistics/ai-insights" element={<LogisticsAIInsights />} />
                              </Route>
                            </Route>
                          </Route>
                          <Route element={<ProtectedRoute allowedRoles={['customer', 'bulk']} />}>
                            <Route path="/customer-dashboard/*" element={<CustomerDashboard />} />
                          </Route>
                          <Route element={<ProtectedRoute allowedRoles={['farmer']} />}>
                            <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
                          </Route>
                          <Route path="*" element={<PageNotFound />} />
                          </Routes>
                          </BrowserRouter>
                        </ErrorBoundary>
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