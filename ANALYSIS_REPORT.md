# KisanSetu — Deep Project Analysis Report

**Audit Date:** 2026-12-29  
**Environment Tested:** Vite `v8.4.0` dev server (`http://localhost:5173/`), Production Build (`npm run build`), `oxlint` (`npm run lint`), and headless Chromium (Puppeteer) across **Desktop (1440×900)**, **Tablet (768×1024)**, and **Mobile (375×812)**.  
**Scope Note:** Analysis only — no application source code was modified.

---

## 1. PROJECT MAP (Routes & Page Files)

### 1.1 Main Application Routes (`src/App.jsx`)

| Route Path | Access / Guard | Component / Page | Source File |
| :--- | :--- | :--- | :--- |
| `/` | Public | `Home` | `src/pages/Home.jsx` |
| `/marketplace` | Public (Lazy) | `Marketplace` | `src/pages/Marketplace.jsx` |
| `/tools` | Public (Lazy) | `SpecialFeatures` | `src/pages/SpecialFeatures.jsx` |
| `/demand-intelligence` | Public (Lazy) | `DemandIntelligenceDashboard` | `src/pages/DemandIntelligenceDashboard.jsx` |
| `/traceability/:traceabilityId` | Public (Lazy) | `ProductTraceability` | `src/pages/ProductTraceability.jsx` |
| `/product/:id` | Public (Lazy) | `ProductDetails` | `src/components/product/ProductDetails.jsx` |
| `/login` | `PublicRoute` | `Login` | `src/pages/Login.jsx` |
| `/register` | `PublicRoute` | `Register` | `src/pages/Register.jsx` |
| `/checkout` | `ProtectedRoute` (`customer`, `bulk`) | `Checkout` | `src/pages/Checkout.jsx` |
| `/order-confirmation` | `ProtectedRoute` (`customer`, `bulk`) | `OrderConfirmation` | `src/pages/OrderConfirmation.jsx` |
| `/customer-dashboard/*` | `ProtectedRoute` (`customer`, `bulk`) | `CustomerDashboard` | `src/pages/CustomerDashboard.jsx` |
| `/farmer-dashboard` | `ProtectedRoute` (`farmer`) | `FarmerDashboard` | `src/pages/FarmerDashboard.jsx` |
| `/farmer/ai-insights` | `ProtectedRoute` (`farmer`) | `FarmerAIInsights` | `src/pages/FarmerAIInsights.jsx` |
| `/admin` | `ProtectedRoute` (`admin`) | `AdminDashboard` | `src/components/admin/pages/AdminDashboard.jsx` |
| `/admin/users` | `ProtectedRoute` (`admin`) | `AdminUsers` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `src/components/admin/pages/AdminUsers.jsx`) |
| `/admin/farmers` | `ProtectedRoute` (`admin`) | `AdminFarmers` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminFarmers.jsx`) |
| `/admin/customers` | `ProtectedRoute` (`admin`) | `AdminCustomers` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminCustomers.jsx`) |
| `/admin/products` | `ProtectedRoute` (`admin`) | `AdminProducts` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminProducts.jsx`) |
| `/admin/categories` | `ProtectedRoute` (`admin`) | `AdminCategories` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminCategories.jsx`) |
| `/admin/orders` | `ProtectedRoute` (`admin`) | `AdminOrders` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminOrders.jsx`) |
| `/admin/reviews` | `ProtectedRoute` (`admin`) | `AdminReviews` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminReviews.jsx`) |
| `/admin/analytics` | `ProtectedRoute` (`admin`) | `AdminAnalytics` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminAnalytics.jsx`) |
| `/admin/payments` | `ProtectedRoute` (`admin`) | `AdminPayments` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminPayments.jsx`) |
| `/admin/reports` | `ProtectedRoute` (`admin`) | `AdminReports` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminReports.jsx`) |
| `/admin/activity` | `ProtectedRoute` (`admin`) | `AdminActivityLogs` | `src/components/admin/pages/AdminWorkspacePages.jsx` |
| `/admin/notifications` | `ProtectedRoute` (`admin`) | `AdminNotifications` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminNotifications.jsx`) |
| `/admin/settings` | `ProtectedRoute` (`admin`) | `AdminSettings` | `src/components/admin/pages/AdminWorkspacePages.jsx` (re-exports `AdminSettings.jsx`) |
| `/admin/ai-insights` | `ProtectedRoute` (`admin`) | `AdminAIInsights` | `src/pages/AdminAIInsights.jsx` |
| `/admin/logistics` | `ProtectedRoute` (`admin`) | `LogisticsDashboard` | `src/components/logistics/pages/LogisticsDashboard.jsx` |
| `/admin/logistics/shipments` | `ProtectedRoute` (`admin`) | `AllShipments` | `src/components/logistics/pages/AllShipments.jsx` |
| `/admin/logistics/shipments/:id` | `ProtectedRoute` (`admin`) | `ShipmentDetailsPage` | `src/components/logistics/pages/LogisticsTools.jsx` |
| `/admin/logistics/pending` | `ProtectedRoute` (`admin`) | `PendingAssignment` | `src/components/logistics/pages/PendingAssignment.jsx` |
| `/admin/logistics/dispatch` | `ProtectedRoute` (`admin`) | `DispatchManagement` | `src/components/logistics/pages/LogisticsTools.jsx` |
| `/admin/logistics/routes` | `ProtectedRoute` (`admin`) | `RouteManagement` | `src/components/logistics/pages/LogisticsTools.jsx` |
| `/admin/logistics/shipping-calculator` | `ProtectedRoute` (`admin`) | `ShippingCostCalculator` | `src/components/logistics/pages/LogisticsTools.jsx` |
| `/admin/logistics/active` | `ProtectedRoute` (`admin`) | `ActiveDeliveries` | `src/components/logistics/pages/ActiveDeliveries.jsx` |
| `/admin/logistics/completed` | `ProtectedRoute` (`admin`) | `CompletedDeliveries` | `src/components/logistics/pages/CompletedDeliveries.jsx` |
| `/admin/logistics/cancelled` | `ProtectedRoute` (`admin`) | `CancelledDeliveries` | `src/components/logistics/pages/CancelledDeliveries.jsx` |
| `/admin/logistics/partners` | `ProtectedRoute` (`admin`) | `DeliveryPartners` | `src/components/logistics/pages/DeliveryPartners.jsx` |
| `/admin/logistics/analytics` | `ProtectedRoute` (`admin`) | `DeliveryAnalytics` | `src/components/logistics/pages/DeliveryAnalytics.jsx` |
| `/admin/logistics/notifications` | `ProtectedRoute` (`admin`) | `LogisticsNotifications` | `src/components/logistics/pages/LogisticsNotifications.jsx` |
| `/admin/logistics/settings` | `ProtectedRoute` (`admin`) | `LogisticsSettings` | `src/components/logistics/pages/LogisticsSettings.jsx` |
| `/admin/logistics/ai-insights` | `ProtectedRoute` (`admin`) | `LogisticsAIInsights` | `src/pages/LogisticsAIInsights.jsx` |
| `*` | Public | `PageNotFound` | `src/components/common/PageNotFound.jsx` |

### 1.2 Customer Dashboard Nested Routes (`src/pages/CustomerDashboard.jsx`)

| Sub-route | Component | Source File |
| :--- | :--- | :--- |
| `/customer-dashboard/overview` | `CustomerOverview` | `src/pages/customer/CustomerOverview.jsx` |
| `/customer-dashboard/orders` | `CustomerOrders` | `src/pages/customer/CustomerOrders.jsx` |
| `/customer-dashboard/track` (alias `tracking`) | `OrderTracking` | `src/pages/customer/OrderTracking.jsx` |
| `/customer-dashboard/cart` | `CustomerCart` | `src/pages/customer/CustomerCart.jsx` |
| `/customer-dashboard/wishlist` | `Wishlist` | `src/pages/customer/Wishlist.jsx` |
| `/customer-dashboard/addresses` | `SavedAddresses` | `src/pages/customer/SavedAddresses.jsx` |
| `/customer-dashboard/recommendations` | `Recommendations` | `src/pages/customer/Recommendations.jsx` |
| `/customer-dashboard/smart-matching` | `SmartBuyerMatching` | `src/components/marketplace/SmartBuyerMatching.jsx` |
| `/customer-dashboard/fpo-procurement` | `FpoProcurementDashboard` (role `bulk` only) | `src/components/customer/FpoProcurementDashboard.jsx` |
| `/customer-dashboard/spending` | `CustomerSpendingAnalytics` | `src/pages/customer/CustomerSpendingAnalytics.jsx` |
| `/customer-dashboard/recently-viewed` | `CustomerRecentlyViewed` | `src/pages/customer/CustomerRecentlyViewed.jsx` |
| `/customer-dashboard/reviews` | `CustomerReviews` | `src/pages/customer/CustomerReviews.jsx` |
| `/customer-dashboard/help` | `CustomerHelp` | `src/pages/customer/CustomerHelp.jsx` |
| `/customer-dashboard/notifications` | `CustomerNotifications` | `src/pages/customer/CustomerNotifications.jsx` |
| `/customer-dashboard/profile` | `CustomerProfile` | `src/pages/customer/CustomerProfile.jsx` |
| `/customer-dashboard/settings` | `CustomerSettings` | `src/pages/customer/CustomerSettings.jsx` |

### 1.3 Farmer Dashboard Tabs (`src/pages/FarmerDashboard.jsx`, state-driven via `activeTab`)

| Tab Key | Component | Source File |
| :--- | :--- | :--- |
| `overview` | Inline overview + `StatsCard` + `SalesChart` | `src/pages/FarmerDashboard.jsx` |
| `products` | `ProductManagement` | `src/components/farmer/ProductManagement.jsx` |
| `add-product` | `AddProductForm` | `src/components/farmer/AddProductForm.jsx` |
| `orders` | `OrdersTable` | `src/components/farmer/OrdersTable.jsx` |
| `inventory` | `InventoryPanel` | `src/components/farmer/InventoryPanel.jsx` |
| `analytics` | `SalesChart` | `src/components/farmer/SalesChart.jsx` |
| `earnings` | `EarningsPanel` | `src/components/farmer/EarningsPanel.jsx` |
| `ai-insights` | `FarmerAIInsights` | `src/pages/FarmerAIInsights.jsx` |
| `market-intelligence` | `FarmerMarketIntelligence` | `src/components/farmer/FarmerMarketIntelligence.jsx` |
| `smart-matching` | `SmartBuyerMatching` | `src/components/marketplace/SmartBuyerMatching.jsx` |
| `profit-calculator` | `ProfitCalculator` | `src/components/farmer/ProfitCalculator.jsx` |
| `notifications` | `NotificationPanel` | `src/components/farmer/NotificationPanel.jsx` |
| `profile` | `FarmerProfile` | `src/components/farmer/FarmerProfile.jsx` |
| `settings` | Inline settings panel | `src/pages/FarmerDashboard.jsx` |

### 1.4 Broken Navigation Links Defined in `Navbar.jsx` (Lead to 404)

| Navbar Constant | Target Path | Why Broken |
| :--- | :--- | :--- |
| `FARMER_MENU_ITEMS` (`src/components/layout/Navbar.jsx:44-52`) | `/farmer-dashboard/products`, `/add-product`, `/orders`, `/earnings`, `/analytics`, `/reviews`, `/feedback`, `/profile`, `/settings` | `src/App.jsx:156` defines `/farmer-dashboard` without `/*`, and `FarmerDashboard.jsx` uses local `useState` instead of URL sub-routes. All 9 links hit `*` (`PageNotFound`). |
| `ADMIN_MENU_ITEMS` (`src/components/layout/Navbar.jsx:67`) | `/admin/help` | No `/admin/help` route exists in `src/App.jsx:116-132`. Hits `PageNotFound`. |

---

## 2. HAR PAGE KA STATUS (Browser Test Results)

| Page / Route | Status | What Works | What Doesn't Work & Why (File & Line) | Console / Network Errors |
| :--- | :--- | :--- | :--- | :--- |
| **Home** (`/`) | **Partially Working** | Hero, search redirect, category click, featured cards, workflow, AI preview, Add to Cart, 0 overflow on all viewports | Navbar wishlist badge count never renders: `Navbar.jsx:78` reads `itemCount` from `useWishlist()`, but `WishlistContext.jsx:62` exports `totalItems` (`undefined` mismatch) | 2× Unsplash `net::ERR_BLOCKED_BY_ORB` (`photo-1598170845058-bfd3f27b7b9c`, `photo-1566385101042-1a0aa0d01125`); fallback SVG triggers |
| **Marketplace** (`/marketplace`) | **Partially Working** | Search, category radios, price/organic/seasonal filters, sort dropdown, Clear All Filters, pagination (12/page), Add to Cart, Wishlist, Compare bar, Mobile filter drawer | Initial load shows 5× Unsplash `ERR_BLOCKED_BY_ORB` image failures on some seed items | 5× Unsplash `net::ERR_BLOCKED_BY_ORB` (`photo-1566385101042...`, `photo-1598170845058...`, `photo-1610832957417...`) |
| **Product Details** (`/product/:id`) | **Partially Working** | Gallery, price & bulk tiers, quantity `+`/`-`, Add to Cart, Buy Now, Wishlist, Reviews, Similar Products, Traceability link | **1) Mobile horizontal overflow (`1070px > 375px`)**: `TraceabilityCard.jsx:29` renders long hex ID without wrapping, and `TraceabilityCard.jsx:26` & `:33` both reuse `.ks-trace-card__copy`.<br>**2)** `TraceabilityCard.jsx:13,32` passes full URL from `getTraceabilityUrl()` (`traceability.js:24`) into `<Link to={traceUrl}>` instead of relative path | 0 console errors; 0 page errors |
| **Product Traceability** (`/traceability/:id`) | **Working** | Encoded product lookup, farm/harvest/quality facts, 5-step demo journey, back link to product, 0 overflow | Purely deterministic demo data (`traceability.js:28-44`) | 0 console/network errors |
| **Special Features / Tools** (`/tools`) | **Working** | Mandi Price Comparison chart (Recharts), Crop Calendar, Profit Calculator, 0 overflow | All market prices are hash-generated demo numbers (`SpecialFeatures.jsx:73-84`) | 0 console/network errors |
| **Demand Intelligence** (`/demand-intelligence`) | **Working** | Crop selector, market filter, 7/14/30-day horizon, demand chart, custom demand records CRUD, 0 overflow | Seed/localStorage demo data only | 0 console/network errors |
| **Login** (`/login`) | **Working** | Identifier/role/password validation, password toggle, Demo Admin quick-fill (`admin@kisansetu.com` / `admin123`), role-based redirect | No "Forgot password" flow (UI link only); requires explicit role selection even when email is unique | 0 console/network errors |
| **Register** (`/register`) | **Working** | Role selection cards (Farmer, Customer, Bulk Buyer), dynamic role fields, Indian mobile/email/password validation, auto-login & redirect | `Register.jsx:22-46` uses external Unsplash card images | 0 console/network errors |
| **Customer Dashboard** (`/customer-dashboard/*`) | **Partially Working** | Overview, Orders, Track, Cart, Wishlist, Addresses, Recommendations, Smart Matching, FPO Procurement (bulk), Spending, Recently Viewed, Reviews, Help, Notifications, Profile, Settings all render cleanly with 0 overflow | **1)** `CustomerOverview` & `Recommendations` inherit Unsplash `ERR_BLOCKED_BY_ORB` on affected products.<br>**2)** `CustomerDashboard.jsx:25-30` restricts `/fpo-procurement` to `role === 'bulk'` (redirects `customer` to overview) | Unsplash `ERR_BLOCKED_BY_ORB` on Overview, Recommendations, Smart Matching |
| **Checkout** (`/checkout`) | **Broken** (conditional crash) | When cart is empty or addresses have `type`, renders form, order summary, payment options | **CRITICAL CRASH:** `AddressSelector.jsx:55` executes `address.type.charAt(0)` without null-safety. Any address missing `type` throws `TypeError` and crashes `/checkout` into `ErrorBoundary`.<br>**2)** Duplicate address selector UI in `Checkout.jsx:273` and `289-323`.<br>**3)** `Checkout.jsx:330` & `AddAddressForm.jsx:40,43,45` use `register.*` translation keys instead of `auth.*` | `TypeError: Cannot read properties of undefined (reading 'charAt')` at `AddressSelector.jsx:55` when `address.type` is missing |
| **Order Confirmation** (`/order-confirmation`) | **Working** | Reads `location.state.order` or latest `kisansetu_orders[0]`, shows order summary & empty fallback if none, 0 overflow | If accessed directly without placing an order, shows "No recent order found" | 0 console/network errors |
| **Farmer Dashboard** (`/farmer-dashboard`) | **Partially Working** | All 14 sidebar tabs (`Overview` through `Settings`) render with 0 overflow; product CRUD, orders, inventory, analytics, earnings, AI assistant, profile editing work | **1)** `Navbar.jsx:44-52` links to `/farmer-dashboard/products`, etc. — all 404 because `App.jsx:156` has no `/*` and `FarmerDashboard.jsx` doesn't sync tabs with URL.<br>**2)** Uploaded product image blob/data URLs may exceed localStorage quota on large files | 0 console/network errors |
| **Farmer AI Insights** (`/farmer/ai-insights`) | **Working** | Renders AI Intelligence Center, crop insights, 0 overflow | Uses demo/local product data | 0 console/network errors |
| **Admin Dashboard & Subpages** (`/admin`, `/admin/*`, 15 routes) | **Partially Working** | All 15 routes render cleanly with 0 overflow on desktop/tablet/mobile (`AdminUsers`, `Farmers`, `Customers`, `Products`, `Categories`, `Orders`, `Reviews`, `Analytics`, `Payments`, `Reports`, `Activity`, `Notifications`, `Settings`, `AI Insights`) | `Navbar.jsx:67` links to `/admin/help` which is not defined in `App.jsx` (404) | 0 console/network errors |
| **Logistics Portal** (`/admin/logistics/*`, 14 routes) | **Working** | All 14 routes (`Overview`, `All Shipments`, `Pending`, `Dispatch`, `Routes`, `Shipping Calculator`, `Active`, `Completed`, `Cancelled`, `Partners`, `Analytics`, `Notifications`, `Settings`, `AI Insights`) render with 0 overflow | Demo data seeded in `localStorage`; `DeliveryPartners.jsx:202` & `:564` trigger React lint warnings (`setState` in effect, `Date.now()` in render) | 0 console/network errors |
| **404 Page** (`*`) | **Working** | Displays `404 - Page Not Found` with navigation back | N/A | 0 console/network errors |

---

## 3. PRODUCT PAGES SPECIAL AUDIT

| Feature / Flow | Status | Observed Browser Behavior & Technical Details | Issues Found |
| :--- | :--- | :--- | :--- |
| **Product List** (`/marketplace`) | **Working** | Displays 12 cards/page from 60+ seeded + farmer-created products (`ProductContext.jsx`). Supports Grid/List toggle and Compare (up to 4). | 5 Unsplash product URLs fail with `ERR_BLOCKED_BY_ORB` before falling back to SVG (`productImageFallback.js`). |
| **Product Detail** (`/product/:id`) | **Partially Working** | Displays gallery, price, bulk discount tiers, farmer card, reviews, similar products, and traceability QR card. | **Mobile overflow (`1070px > 375px`)** in `TraceabilityCard.jsx` (`ks-trace-card__copy` & long `KS-...` string); `getTraceabilityUrl()` returns absolute URL inside `<Link>`. |
| **Add to Cart** | **Working** | Works from `Home`, `Marketplace` (`ProductCard.jsx`), `ProductDetails` (`ProductInfo.jsx`), and `Wishlist`. Enforces MOQ & stock limits via `CartContext.jsx:48-92` and persists to `kisansetu_cart`. | None functional; syncs immediately across `Navbar` badge and `CustomerCart`. |
| **Cart** (`/customer-dashboard/cart`) | **Working** | Lists items, `+`/`-` quantity respects MOQ & stock (`CustomerCart.jsx:31-39`), Move to Wishlist, Remove, subtotal/bulk savings/delivery fee calculation, Proceed to Checkout button. | Empty state uses `<a href="/marketplace">` (`CustomerCart.jsx:68`) causing a full page reload instead of SPA `<Link>`. |
| **Checkout** (`/checkout` & `/order-confirmation`) | **Broken (Conditional)** | Calculates totals, validates name/mobile/cart/stock/address, decrements product stock on order (`Checkout.jsx:197-209`), clears cart, saves to `kisansetu_orders`. | **Crashes** into `ErrorBoundary` at `AddressSelector.jsx:55` if any address lacks `type`. Also renders duplicate address selector blocks (`Checkout.jsx:273` vs `:289-323`). |
| **Search** | **Working** | `MarketplaceSearch` (`input.search-input`) filters products by name/category/variety/farmer in `Marketplace.jsx:92` using `searchProducts.js`. | URL `?search=` param syncs on mount (`Marketplace.jsx:111-116`). |
| **Filter** | **Working** | Category radios (`Vegetables`, `Fruits`, `Grains`, `Pulses`, `Spices`, `Dairy Products`), Location, Price Min/Max, Availability, Rating, Organic, Seasonal, Active Filter Chips, Clear All Filters, and Mobile Filter Drawer (`is-mobile`). | Unimported duplicate `src/components/marketplace/AdvancedFilters.jsx` and `src/components/product/ProductFilters.jsx` exist in repo. |
| **Sort** | **Working** | `SortDropdown.jsx` sorts by Relevance, Price Low→High (`₹23` first), Price High→Low (`₹413` first), Highest Rated, Most Popular, Newest First, Nearest Farmer (`sortProducts.js`). | `Newest First` falls back to string `id.localeCompare` when `harvestDate` ties. |

---

## 4. DATA FLOW

| Data Domain | Source / Persistence | Hardcoded / Seeded Parts | API / Network Calls |
| :--- | :--- | :--- | :--- |
| **Auth & Users** | `localStorage` (`kisansetu_user`, `kisansetu_demo_users`) via `AuthContext.jsx` | `DEMO_ADMIN_ACCOUNT` (`admin@kisansetu.com` / `admin123`) in `src/data/demoUsers.js` | **None** (100% client-side) |
| **Products** | `localStorage` (`kisansetu_products`) via `ProductContext.jsx` | 60+ generated Indian farm items in `src/data/products.js` | External Unsplash URLs (`images.unsplash.com`); 5 URLs fail with `ERR_BLOCKED_BY_ORB` |
| **Cart** | `localStorage` (`kisansetu_cart`) via `CartContext.jsx` | `DEMO_BULK_PRICE_TIERS` in `src/utils/bulkPricing.js` | **None** |
| **Wishlist** | `localStorage` (`kisansetu_wishlist` or `kisansetu_wishlist:<user>`) via `WishlistContext.jsx` | None | **None** |
| **Addresses & Orders** | `localStorage` (`kisansetu_saved_addresses:<user>`, `kisansetu_orders`) via `AddressContext.jsx` & `Checkout.jsx` | Fixed `₹50` delivery fee in `Checkout.jsx:46,63` (`₹40 + ₹10` in `CustomerCart.jsx:25-26` — **inconsistent!**) | **None** |
| **Reviews** | `localStorage` (`kisansetu_reviews`) via `ReviewContext.jsx` | None | **None** |
| **Notifications** | `localStorage` (`kisansetu_notifications:<user>`, `kisansetu_admin_notifications`, `kisansetu_logistics_notifications`) | Preference defaults in `NotificationContext.jsx:11-24` | **None** |
| **Logistics & Shipments** | `localStorage` (`kisansetu_shipments`, `kisansetu_delivery_partners`, `kisansetu_route_plans`, `kisansetu_delivery_charges`) | `demoDeliveryPartners` (`src/data/demoDeliveryPartners.js`) | External DiceBear avatar URLs (`api.dicebear.com`) |
| **AI Demand Forecast** | `localStorage` (`kisansetu_demand_forecast_seed_records`, `kisansetu_demand_forecast_settings`) | `demandForecastHistory.js`, `cropDemandData.js`, `marketDemandData.js`, `buyerRequirements.js` | **None** (pure JS heuristics) |

---

## 5. CODE ISSUES

| Category | Exact Location | Issue Description |
| :--- | :--- | :--- |
| **Broken State / Property Mismatch** | `src/components/layout/Navbar.jsx:78` vs `src/context/WishlistContext.jsx:62` | `Navbar.jsx` destructures `itemCount: wishlistCount` from `useWishlist()`, but `WishlistContext` exports `totalItems` — navbar wishlist count is always `undefined`. |
| **Broken Navigation Routes** | `src/components/layout/Navbar.jsx:44-52,67` vs `src/App.jsx:116-132,156` | 9 Farmer dropdown links (`/farmer-dashboard/products`, etc.) and 1 Admin link (`/admin/help`) route to `PageNotFound` (`*`). |
| **Unused / Orphaned Files (0 imports)** | `src/components/marketplace/AdvancedFilters.jsx`, `src/components/product/ProductFilters.jsx`, `src/components/product/ProductGrid.jsx`, `src/components/auth/RoleGuard.jsx`, `src/components/common/AccessDenied.jsx`, `src/utils/orderValidator.js`, `src/utils/priceTrendDemo.js`, `src/utils/productValidator.js`, `src/utils/shipmentValidator.js`, `src/utils/stockInsights.js` | Dead code left in the repository; never imported by any active page or component. |
| **Duplicate Logic / UI** | `src/pages/Checkout.jsx:273` & `289-323`; `src/pages/AI/DemandForecast.jsx` vs `src/pages/DemandIntelligenceDashboard.jsx`; `CustomerCart.jsx:25-26` vs `Checkout.jsx:63` | Checkout renders two address selectors; `DemandForecast.jsx` is a 1-line re-export wrapper; delivery fee is `₹40 + ₹10` in Cart vs `₹50` flat in Checkout. |
| **Missing Null Safety** | `src/components/checkout/AddressSelector.jsx:55` | `address.type.charAt(0)` crashes `/checkout` if `address.type` is `undefined`. |
| **CSS Class Collision** | `src/components/product/TraceabilityCard.jsx:26` & `:33` | Both the wrapper `<div>` and the Copy `<button>` share `className="ks-trace-card__copy"`. |
| **Lint Warnings** | Project-wide (`npm run lint`) | `oxlint` reports **197 warnings** (0 errors) across 247 files: unused imports/params, `react(purity)` (`Date.now()` / `new Date()` in render), `react(set-state-in-effect)`, `react(only-export-components)`, unnecessary regex escapes. |
| **Large Bundle Warning** | `npm run build` output | `dist/assets/index-*.js` is **735.12 kB** (>500 kB) and `CartesianChart-*.js` is **405.12 kB**. |

---

## 6. UI/UX & ACCESSIBILITY AUDIT

| Area | Severity | Finding & Exact Location |
| :--- | :--- | :--- |
| **Mobile Overflow (375px)** | **Critical** | `/product/:id` overflows horizontally to **1070px** (`1070 > 375`) due to `TraceabilityCard.jsx` (`.ks-trace-card__copy` and long unbroken `KS-...` hex ID). All other ~55 tested routes passed `scrollWidth <= innerWidth` at 1440px, 768px, and 375px. |
| **Broken External Images** | **Medium** | 5 Unsplash URLs in `src/data/products.js` fail with `net::ERR_BLOCKED_BY_ORB` on Home, Marketplace, Customer Overview, Recommendations, and Smart Matching (mitigated partially by SVG fallback). |
| **Keyboard Accessibility** | **Medium** | `src/components/checkout/PaymentMethod.jsx:78-83` & `97-102` use `<div role="radio" tabIndex={0} onClick={...}>` without `onKeyDown` (Enter/Space) support. |
| **SPA Navigation Break** | **Low** | `src/pages/customer/CustomerCart.jsx:68` uses `<a href="/marketplace">` instead of `<Link to="/marketplace">`, causing a full browser reload and losing transient memory state. |
| **Inconsistent Pricing UI** | **Low** | `CustomerCart.jsx` shows Delivery `₹40` + Platform `₹10`, whereas `Checkout.jsx` shows Delivery `₹50` flat. |

---

## 7. BACKEND READINESS

| Requirement | Current State | What Is Missing |
| :--- | :--- | :--- |
| **API Client & Config** | No `fetch`/`axios` layer; no `.env` API base URL | Central HTTP client (`apiClient.js`) with base URL, request/response interceptors, retry, and timeout handling. |
| **Authentication & Security** | Plaintext passwords stored in `kisansetu_demo_users` in `localStorage` (`AuthContext.jsx:42-92`) | Backend JWT/OAuth2 + HTTP-only cookies, password hashing, token refresh, server-side RBAC enforcement. |
| **Database & Persistence** | 15+ `kisansetu_*` `localStorage` keys | PostgreSQL/MongoDB schemas for Users, Products, Orders, Shipments, Reviews, Addresses, Notifications. |
| **Payment Gateway** | Simulated COD/Online radio toggle (`PaymentMethod.jsx`) | Razorpay/Stripe/UPI order creation, webhook verification, and payment status reconciliation. |
| **Media / Image Upload** | `URL.createObjectURL` / base64 in `AddProductForm` | S3 / Cloudinary / Firebase Storage signed upload endpoint + CDN image optimization. |
| **Server-side Search & Pagination** | All 60+ products loaded into memory (`ProductContext.jsx`) | Backend `/api/products?search=&category=&sort=&page=` endpoint for scalability. |
| **Real-time Notifications & Tracking** | `window.dispatchEvent(new CustomEvent(...))` + local state | WebSockets / SSE / Push notifications and real carrier tracking webhooks. |

---

## 8. PRIORITY LIST & RECOMMENDED FIXES

| Priority | Issue | Exact Location | Recommended Fix |
| :--- | :--- | :--- | :--- |
| **Critical** | `/checkout` crashes into `ErrorBoundary` when any saved address lacks `type` | `src/components/checkout/AddressSelector.jsx:55` | Guard `address.type`: `const typeLabel = address.type || 'other';` and use `typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1)`. |
| **Critical** | Mobile horizontal overflow (`1070 > 375`) on `/product/:id` | `src/components/product/TraceabilityCard.jsx:26,29,33` & `TraceabilityCard.css` | Rename button class from `ks-trace-card__copy` to `ks-trace-card__copy-btn`; add `overflow-wrap: anywhere; word-break: break-word; min-width: 0;` on `.ks-trace-card__copy` and `strong`. |
| **Critical** | 10 broken Navbar links (`FARMER_MENU_ITEMS` & `/admin/help`) route to 404 | `src/components/layout/Navbar.jsx:44-52,67` & `src/App.jsx:156` | Support `/farmer-dashboard/:tab` in `App.jsx` + `FarmerDashboard.jsx` (sync `activeTab` with URL param), and either add `/admin/help` or remove it from `ADMIN_MENU_ITEMS`. |
| **Medium** | Navbar wishlist count always `undefined` | `src/components/layout/Navbar.jsx:78` | Destructure `totalItems: wishlistCount` (or export `itemCount: items.length` in `WishlistContext.jsx`). |
| **Medium** | 5 Unsplash product URLs fail with `net::ERR_BLOCKED_BY_ORB` | `src/data/products.js` | Replace blocked Unsplash photo IDs with verified working URLs or local bundled assets in `src/assets/`. |
| **Medium** | Duplicate address selector rendered in Checkout | `src/pages/Checkout.jsx:273` & `289-323` | Remove the redundant inline `.address-list` block and keep `<AddressSelector />` as the single source of truth. |
| **Medium** | Relative vs full URL in `<Link>` on TraceabilityCard | `src/components/product/TraceabilityCard.jsx:13,32` | Pass `/traceability/${traceId}` to `<Link to={...}>` and keep `getTraceabilityUrl()` only for clipboard copy. |
| **Medium** | Keyboard accessibility missing on `PaymentMethod` radio divs | `src/components/checkout/PaymentMethod.jsx:78-83,97-102` | Add `onKeyDown` handling `Enter` and `' '` (Space), or use native `<input type="radio">` inside `<label>`. |
| **Low** | 10 unused files / dead components & 197 `oxlint` warnings | `AdvancedFilters.jsx`, `ProductFilters.jsx`, `ProductGrid.jsx`, `RoleGuard.jsx`, `AccessDenied.jsx`, 5 `src/utils/*.js` | Remove or archive unused files and clean up unused imports, `Date.now()` in render, and `setState` in effects. |
| **Low** | Full-page reload `<a href="/marketplace">` & fee mismatch (`₹40+₹10` vs `₹50`) | `src/pages/customer/CustomerCart.jsx:25-26,68` & `Checkout.jsx:63` | Replace `<a>` with React Router `<Link to="/marketplace">`; unify fee calculation in a shared helper. |
| **Low** | Main JS bundle chunk `735.12 kB` exceeds Vite 500 kB threshold | `vite.config.js` / `src/App.jsx` | Configure `build.rolldownOptions.output.manualChunks` (vendor, recharts, framer-motion) and lazy-load `Home`/`Login`/`Register` if desired. |
