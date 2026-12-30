# KisanSetu — Full Re-Audit Report (v2)

**Audit Date:** 2026-12-29  
**Scope:** Analysis only (no source code changed). Re-tested after critical fixes, bug fixes, PS 26033 features, Route Optimizer, Real Traceability, Farmer Trust features, `/why-kisansetu`, and Navbar cleanup.

---

## 1. Build & Lint Comparison (Audit 1 vs Audit 2)

| Metric | Audit 1 | Audit 2 | Change |
| :--- | :--- | :--- | :--- |
| **`npm run build`** | Passed (`3452` modules, `4.06s`) | Passed (`3505` modules, `4.71s`) | +53 modules (Leaflet + new pages) |
| **Main JS Bundle (`index-*.js`)** | `735.12 kB` | `736.74 kB` | `+1.62 kB` (>500 kB Vite warning) |
| **`oxlint` Errors** | **0** | **0** | Clean |
| **`oxlint` Warnings** | **197** (247 files) | **195** (244 files) | **−2 warnings** (after removing 10 dead files) |

---

## 2. Previous Audit Bugs — Re-verification

| Bug from Audit 1 | Status | Evidence |
| :--- | :--- | :--- |
| `AddressSelector.jsx:55` crash on missing `address.type` | **FIXED** | `/checkout` with address missing `type` rendered `"Other"` with 0 errors. |
| `ProductDetails` 375px horizontal overflow (`1070 > 375`) | **FIXED** | `scrollWidth: 375 === innerWidth: 375` on `/product/prod-vegetables-001`. |
| `Navbar.jsx` 9 broken `/farmer-dashboard/*` links (404) | **FIXED** | All 8 active farmer routes render with `status: OK` and URL ↔ tab sync works. `reviews`/`feedback` removed. |
| `Navbar.jsx:67` broken `/admin/help` link (404) | **FIXED** | `/admin/help` renders `"Admin Help & Support"` (`status: OK`). |
| `Navbar.jsx` `useWishlist()` `itemCount` vs `totalItems` mismatch | **FIXED** | Now destructures `totalItems: wishlistCount`. |
| 5+ Unsplash `ERR_BLOCKED_BY_ORB` image failures | **FIXED** | **0 network errors** on Home, Marketplace, and ProductDetails after removing broken IDs. |
| Duplicate address selector in `Checkout.jsx` | **FIXED** | Only `<AddressSelector />` remains. |
| `TraceabilityCard.jsx` full URL in `<Link to>` | **FIXED** | `hasRelativeTraceLink: true` (`a[href^="/traceability/"]`); QR keeps `window.location.origin`. |
| `PaymentMethod.jsx` keyboard access on `role="radio"` | **FIXED** | `Enter` and `Space` `onKeyDown` handlers added. |
| Delivery fee mismatch (`₹40+₹10` vs `₹50`) | **FIXED** | Unified via `src/utils/deliveryFee.js` (`TOTAL_DELIVERY_FEE = 50`). |
| `CustomerCart.jsx` `<a href="/marketplace">` full reload | **FIXED** | Replaced with React Router `<Link to="/marketplace">`. |
| `Checkout.jsx` & `AddAddressForm.jsx` `register.*` keys | **FIXED** | Replaced with `auth.*` keys. |
| 10 unused/dead files in `src/` | **FIXED** | Removed (verified 0 imports). |
| `Login.jsx` "Forgot password" link | **FIXED** | Opens inline demo email reset form with validation & local confirmation. |

---

## 3. New Features Verification

| Feature | Status | Verification Notes |
| :--- | :--- | :--- |
| **`PriceBreakdownCard` (`/product/:id`)** | **Working** | Renders on `/product/prod-vegetables-001` (`hasPriceBreakdown: true`), stacked Recharts chart, mandi commission & middlemen margin assumptions shown. |
| **Impact Dashboard (`/impact`)** | **Working** | 5 cards + Recharts comparison chart, dynamic calculation from `products` & `kisansetu_orders`, 0 overflow at 1440/768/375. |
| **AI Route Optimizer (`/admin/logistics/routes`)** | **Working** | Pure JS `Nearest Neighbour + 2-opt` (`src/utils/routeOptimizer.js`), comparison card (`18.4% distance saved (61 km)`), Leaflet + OpenStreetMap map with graceful fallback. |
| **Real Traceability (`/traceability/:id`)** | **Working** | Farmer-declared vs demo badges (9 source badges), 6-step shipment-linked timeline, Web Crypto SHA-256 fingerprint (64 hex chars) + Verify button, QR encodes full `window.location.origin` URL. |
| **Farmer Trust (`/trust`, `EarningsPanel`, `FarmerProfile`, `OrdersTable`)** | **Working** | `/trust` renders 5 promises + demo support card; `EarningsPanel` shows Payment Tracker (`48 ghante`), `Fee Transparency` (`platformFees.js`), Price Fairness & Support; `FarmerProfile` has 3-step demo verification (no Aadhaar); `OrdersTable` has buyer rating + `"Issue raise karo"` modal saving to `kisansetu_disputes`. |
| **Why KisanSetu (`/why-kisansetu`)** | **Working** | Hero, 2 flow diagrams, 6-platform comparison table, 3 pillar links, prototype note & 4-point roadmap. 0 overflow at 1440/768/375. |
| **Navbar Cleanup** | **Working** | `About Us` (`hasNavbarAboutUs: false`) and `AI Insights` (`hasNavbarAiInsights: false`) removed; `Impact` link present (`hasNavbarImpact: true`). |

---

## 4. Full Route Status Table (1440px / 768px / 375px)

| Page | Status | Issue | File:Line | Severity |
| :--- | :--- | :--- | :--- | :--- |
| `/` (Home) | **OK** | None (0 overflow, 0 console/net errors) | — | — |
| `/marketplace` | **OK** | None (0 overflow, 0 console/net errors) | — | — |
| `/product/:id` | **OK** | None (0 overflow on 375px, `PriceBreakdownCard` renders) | — | — |
| `/traceability/:id` | **OK** | None (0 overflow, SHA-256 & QR working) | — | — |
| `/tools` | **OK** | None (demo hash prices) | — | — |
| `/demand-intelligence` | **OK** | None (demo data) | — | — |
| `/impact` | **OK** | None (0 overflow, demo estimates labeled) | — | — |
| `/trust` | **OK** | None (0 overflow, 5 promises + support card) | — | — |
| `/why-kisansetu` | **OK** | None (0 overflow, table scrolls cleanly inside wrapper) | — | — |
| `/login` | **OK** | None (forgot password demo flow works) | — | — |
| `/register` | **OK** | None | — | — |
| `/checkout` (missing `type`) | **OK** | None (previous crash fixed) | — | — |
| `/order-confirmation` | **OK** | None (`Scan to verify` link added) | — | — |
| `/customer-dashboard/*` | **OK** | None (Overview, Orders, Cart tested at all 3 sizes) | — | — |
| `/farmer-dashboard/*` | **OK** | None (all 8 tested URLs render, 0 overflow) | — | — |
| `/admin` | **OK** | None | — | — |
| `/admin/help` | **OK** | None (previous 404 fixed) | — | — |
| `/admin/logistics` | **OK** | None | — | — |
| `/admin/logistics/routes` | **OK** | None (0 overflow, Leaflet + 2-opt working) | — | — |
| **Corrupt `localStorage` test** | **OK** | App survives corrupt JSON safely via `try/catch` (logs `SyntaxError` to console as expected) | `src/utils/storage.js:5-13` | Low |
| **Bundle Size** | **Warning** | Main chunk `index-*.js` is `736.74 kB` (>500 kB Vite limit) | `vite.config.js` | Low |
| **Lint Warnings** | **Warning** | 195 non-blocking `oxlint` warnings (unused vars, purity, `setState` in effect) | Project-wide | Low |
