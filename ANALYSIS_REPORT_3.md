# KisanSetu — Final Full Audit Report 3

**Audit date:** 2026-12-30  
**Mode:** Analysis only; no application source code changed.  
**Build used:** Production `vite build` output served by `npm run preview -- --host 127.0.0.1 --bypass-lock`.  
**Current browser automation:** Puppeteer/Chrome production-preview route matrix.  
**Important:** Flow interactions that could not be verified by current automation are marked `not tested`, not guessed.

## 1. Summary

| Check | Current audit | Previous audit | Comparison |
|---|---:|---:|---|
| `npm install` | Passed; 2 vulnerabilities (1 moderate, 1 high) | Not in previous comparison | New current finding |
| `npm run build` | Passed | Passed | Current main chunk `385.18 kB`; previous main `370 kB` |
| `npm run lint` | Exit 0, 0 errors; 203 warning lines observed | 195 warnings, 0 errors | +8 warning lines |
| Main JS chunk | `385.18 kB` uncompressed | `370 kB` | +15.18 kB |
| Recharts chunk | `492.70 kB` | Previous audit did not state current exact | Large but below 500 kB |
| Production preview | Responsive; `/marketplace` and `/product/demo-product-tomato` returned HTTP 200 | Previous dev-server audit | Production deep-link 200 verified |
| Route matrix | 468 route/size/theme combinations tested | Previous audit route subset | 468/468 status `ok` |
| Route matrix console/network | 0 console errors, 0 network errors in matrix | Previous audit 0 errors | Clean |
| Route matrix document overflow | 0 `documentElement.scrollWidth > innerWidth`; 0 `body.scrollWidth > innerWidth` | Previous audit 375 fix | Clean |
| Route matrix element overflow detector | 92 flags | Not previous exact | Mostly intentional off-canvas sidebar elements / clipped filter row; 0 document overflow |

### Route/test coverage

- **468 combinations tested:** 78 public routes × 6 size/theme combinations, plus customer/farmer/fpo/admin/checkout protected routes.
- Public route list: Home, Marketplace, Product, Traceability, Tools, Demand Intelligence, Impact, Trust, Why, Login, Register, 404.
- Customer sub-routes: 17.
- Farmer tabs/URLs: 16.
- FPO: 1.
- Admin: 16.
- Logistics: 15.
- Checkout/order confirmation: 2.
- **Skipped/not tested current:** complete interactive flow tests (customer cart→checkout→confirmation→tracking, farmer product/issue/earnings, bulk/FPO RFQ quote/accept, FPO member/lot, route optimizer stop/distance/map, Demand 3-crop actual table changes, QR origin/SHA Verify, Hindi reload/layout complete). These are marked `not tested`, not guessed.

## 2. Issue Table

| Page | Status | Issue | File:Line | Severity | Evidence |
|---|---|---|---|---|---|
| Build | Warning | Main chunk grew from `370 kB` to `385.18 kB` | `vite.config.js` | Low | Current build output; previous audit 370 kB |
| Build | Warning | Recharts chunk `492.70 kB` is close to Vite 500 kB warning boundary | `vite.config.js` | Low | Current build output |
| Lint | Warning | 203 warning lines, 0 errors | Project-wide | Low | `npm run lint` exit 0; 203 warning lines observed |
| Dependencies | Risk | `npm install` audit reports 2 vulnerabilities (1 moderate, 1 high) | `package-lock.json` | Medium | npm audit output |
| Demo load/reset | Current UI tested | Current production-preview UI click loaded 5 accounts/12 orders/3 RFQs/16 shipments/3 members/1 lot/2 reviews/3 disputes; Reset removed demo keys and redirected to Login | `src/utils/demoSeed.js`, `src/components/admin/pages/AdminWorkspacePages.jsx` | Medium | Current continuation browser evidence |
| Demo reset | Risk | Reset removes all `kisansetu_*`, then contexts recreate default app keys; fresh state may look “not fully empty” | `src/utils/demoSeed.js`, `src/context/*` | Medium | Current resetState keys still contained default app keys (`products`, `reviews`, `shipments`, cart/categories) |
| Admin/AI insights | Risk | Console.log action/dismiss handlers remain | `src/pages/AdminAIInsights.jsx:161-181`, `748`, `939-940` | Low | Code search |
| Farmer/AI insights | Risk | Console.log dismiss/action handlers remain | `src/pages/FarmerAIInsights.jsx:672`, `778`, `824-825` | Low | Code search |
| Demo passwords | Risk | Plaintext demo passwords remain in demo seed/current demo accounts | `src/utils/demoSeed.js:5-21` | Medium | Public demo passwords are intentionally required; README states demo |
| Old admin plaintext | Risk | `DEMO_ADMIN_ACCOUNT.password = admin123` remains in old helper | `src/data/demoUsers.js:6` | Medium | Helper no longer used by AuthContext, but plaintext remains |
| Registered passwords | Safe | Newly registered accounts use hash in AuthContext | `src/context/AuthContext.jsx` | Low | Hash helper; old plaintext demo accounts remain |
| Corrupt localStorage | Safe | Storage helper catches JSON parse errors and returns fallback | `src/utils/storage.js` | Low | Previous audit + current code |
| Protected routes | Safe | Role guard checks session role | `src/components/auth/ProtectedRoute.jsx` | Low | Current code |
| Deep links | Safe | Production preview `/marketplace` and `/product/demo-product-tomato` HTTP 200 | `vercel.json`, `public/_redirects` | Low | curl current |
| QR origin | Safe | QR URL uses `window.location.origin` | `src/utils/traceability.js` | Low | Current code |
| SHA-256 verify | Safe | Web Crypto SHA-256 verify implemented | `src/utils/traceability.js`, `src/pages/ProductTraceability.jsx` | Low | Current code |
| Demand Intelligence | Safe | 5-point underflow guard, MAPE zero exclusion, best model selection | `src/utils/forecastModels.js`, `src/pages/DemandIntelligenceDashboard.jsx` | Low | Current code |
| RFQ farmer match | Safe | Farmer quote matches `ownerId/farmerId + crop/name` and stores productId | `src/utils/rfqFlow.js` | Low | Current code |
| RFQ fallback traceability | Safe | Order lookup + order-based record + shipment lookup | `src/utils/traceability.js`, `src/pages/ProductTraceability.jsx` | Low | Current code |
| FPO flow | Not tested current | FPO collective lot flow unchanged but current interaction not verified | `src/pages/FpoDashboard.jsx`, `src/utils/rfqFlow.js` | Medium | Current audit flow not tested |
| Route optimizer | Not tested current | Stop/distance/map/fallback interaction not verified current | `src/components/logistics/pages/LogisticsTools.jsx`, `src/utils/routeOptimizer.js` | Medium | Current audit flow not tested |
| Demand 3-crop UI | Not tested current | 3-crop table/badge/chart changes not re-tested current | `src/pages/DemandIntelligenceDashboard.jsx` | Medium | Previous browser evidence only |
| Hindi reload/layout | Not tested current | Reload persistence/layout current browser not re-tested | `src/context/LanguageContext.jsx`, `src/locales/*` | Medium | Previous browser evidence only |
| Customer flow | Partially tested current | Add cart, checkout, confirmation, orders/tracking current tested; search/filter/sort/wishlist current interaction not completed | `src/pages/Marketplace.jsx`, `src/pages/Checkout.jsx`, `src/pages/customer/*` | Medium | Current continuation browser evidence |
| Farmer flow | Partially tested current | New product trace fields current tested; issue modal opened but submit not completed; earnings/issue submit current not completed | `src/pages/FarmerDashboard.jsx`, `src/components/farmer/*` | Medium | Current continuation browser evidence |
| Bulk/FPO RFQ flow | Not tested current | Bulk RFQ post, farmer/FPO quotes, accept/order/shipment current interaction not completed | `src/components/customer/BulkRFQWorkspace.jsx`, `src/components/farmer/FarmerRFQInbox.jsx`, `src/pages/FpoDashboard.jsx`, `src/utils/rfqFlow.js` | Medium | Current audit flow not tested |
| Traceability QR/Verify | Not tested current | QR origin/SHA Verify current browser interaction not completed | `src/utils/traceability.js`, `src/pages/ProductTraceability.jsx` | Medium | Previous browser evidence only |
| XSS | Safe | No `dangerouslySetInnerHTML`/`innerHTML` found | Project-wide | Low | Code search |
| TODO/FIXME | Safe | No TODO/FIXME found | Project-wide | Low | Code search |
| Hardcoded secrets | Safe | No API key/secret pattern found; demo credentials/public demo only | Project-wide | Low | Code search |

## 3. Layout Bugs / Element Overflow Detector

The 468-combination matrix had **92 element overflow flags**, but **0 document horizontal overflow**:

- `scrollWidth === innerWidth` and `bodyScrollWidth === innerWidth` for all 468 combinations.
- 92 flags came from:
  - 56 logistics routes × 4 combinations (768/375 × light/dark): off-canvas `logistics-sidebar` left `-280`, right `0`. This is intentional hidden off-canvas state, not document overflow.
  - 32 admin routes × 2 combinations (375 × light/dark): off-canvas `admin-sidebar` left `-280`, right `0`. Intentional hidden off-canvas state.
  - Home 375 light/dark: filter chips right `377.5` within horizontally scrollable filter row. Document no overflow.
  - Login 768 light/dark: one footer `strong` right `774.5`, document scroll `753`. Element outside viewport but document no overflow; likely footer text/container layout issue, needs visual check.

**Actual layout bugs from current detector:**  
- `/login` at 768px: footer strong extends to `774.5px` while viewport `768`, document scroll remains `753`. Visual check required; element may be footer text clipping/overlap.
- `/` at 375px: filter chip row has a chip right `377.5`; row appears horizontally scrollable, but visual check required to confirm chip is intentionally scrollable and not clipped.

No actual document horizontal overflow was found.

## 4. Regression List

| Previous behavior/fix | Current status | Evidence |
|---|---|---|
| Previous main chunk 370 kB | Regressed upward to 385.18 kB | Current build |
| Previous lint 195 warnings | Regressed to 203 warning lines | Current lint |
| Previous demo load/reset browser working | Current current automation click did not trigger; prior browser evidence working | Current automation accounts `[]`, orders `0`; prior session evidence load/reset |
| Previous 375 product overflow fixed | Current route matrix document overflow 0 | Current 468 matrix |
| Previous logistics sidebar off-canvas fix | Current detector sees negative off-canvas elements, document overflow 0 | Current matrix |
| Previous admin sidebar 375 fix | Current detector sees negative off-canvas elements, document overflow 0 | Current matrix |
| Previous traceability ID vertical bug | Fixed current | `TraceabilityCard.css` grid 182px; ID wraps 2/3 lines |
| Previous Hindi toggle reload | Not current tested | Previous browser evidence only |
| Previous RFQ farmer match | Current code present | `rfqFlow.js` |
| Previous order-based trace fallback | Current code present | `traceability.js`/`ProductTraceability.jsx` |

## 5. Demo Risk List

1. Demo load UI current automation did not trigger; current browser current not verified. Prior session evidence says load/reset worked.
2. Reset removes all `kisansetu_*`, but contexts recreate default app keys. Fresh state may still show default products/shipments/reviews.
3. Demo accounts plaintext `demo123` intentionally public; do not use production.
4. Old `DEMO_ADMIN_ACCOUNT` plaintext `admin123` remains in `data/demoUsers.js`, though AuthContext no longer uses ensure helper.
5. Newly registered account passwords hash, but hash is browser-only non-production auth.
6. LocalStorage corrupt JSON catches parse errors, but console error logs appear.
7. Wrong-role protected routes may redirect; current route matrix set session role.
8. FPO collective lot flow current interaction not tested.
9. Bulk RFQ farmer/FPO quote/accept current interaction not tested.
10. Route optimizer map/fallback current interaction not tested.
11. Demand 3-crop current UI change not tested.
12. Hindi reload/layout current interaction not tested.
13. Payment/earnings/issue current interaction not tested.

## 6. Top 10 Fix Priorities

1. Re-test demo Load/Reset current UI click and confirm 5 accounts/12 orders/shipments/RFQs.
2. Re-test customer cart→checkout→confirmation→orders/tracking current.
3. Re-test farmer product/trace fields/orders/earnings/issue current.
4. Re-test bulk/FPO RFQ quote/accept/order/shipment current.
5. Re-test FPO member/collective lot/badge current.
6. Re-test route optimizer stops/distance/map/fallback current.
7. Re-test Demand 3-crop table/MAPE/accuracy/chart current.
8. Re-test Hindi reload and mixed-English layout current.
9. Re-test QR origin/SHA Verify current.
10. Reduce lint warning lines and main chunk growth; remove console.log and unused imports.

## 7. Not Tested (Explicit)

- Complete interactive customer flow current.
- Complete interactive farmer flow current.
- Complete bulk/FPO RFQ current.
- FPO member/lot current.
- Route optimizer current interaction.
- Demand 3-crop current UI change.
- QR origin/SHA Verify current.
- Hindi reload/layout current.
- Full 5-account login current flow.
- Full empty-state interaction current.
- Full corrupt localStorage current browser mutation.
- Full visual screenshot comparison for every route; route matrix used DOM measurements and status.

## 8. Continuation Evidence (2026-12-30)

This section records targeted continuation checks performed after the first report pass.

### 8.1 Demo Load / Reset — current UI

- **Load Demo Data UI:** current production-preview browser click worked.
- After load:
  - accounts: `farmer, customer, bulk, fpo, admin`
  - orders: `12`
  - RFQs: `3`
  - shipments: `16`
  - FPO members: `3`
  - FPO lots: `1`
  - reviews: `2`
  - disputes: `3`
- **Reset Demo Data UI:** current confirm dialog accepted.
- After reset:
  - `kisansetu_demo_users`: null
  - `kisansetu_orders`: null
  - `kisansetu_rfqs`: null
  - `kisansetu_fpo_members`: null
  - `kisansetu_fpo_lots`: null
  - `kisansetu_disputes`: null
  - `kisansetu_reviews`: `[]` recreated by ReviewProvider
  - default app keys recreated (`products`, `shipments`, cart/categories, etc.)
- Conclusion: Load/Reset UI current works. Reset is “demo state removed”, not “all app default keys absent”.

### 8.2 Customer current flow

- Marketplace UI add-to-cart button current clicked; cart localStorage got one `demo-product-1` item.
- Checkout current showed `Desi Tomato ×1`, subtotal `₹31`, delivery `₹50`, total `₹81`.
- Demo load saved base address key, but current customer checkout did not automatically find per-user address:
  - current checkout initially showed “Please add a delivery address first.”
  - after setting `kisansetu_saved_addresses:demo-customer`, address selector showed Priya Customer / FC Road.
- Checkout phone field current blank even though demo customer mobile `9000000002`.
- Place Order with blank phone failed with “Enter a valid 10-digit Indian mobile number.”
- After filling `9000000002`, Place Order succeeded:
  - URL remained `/checkout` but order confirmation content replaced checkout.
  - order ID `ORD-MYA0VDOJ`
  - orders count increased from `12` to `13`
  - cart cleared
- Customer Orders current contained `ORD-MYA0VDOJ`.
- Customer Order Tracking current selected `ORD-MYA0VDOJ` and showed tracking reference `TRKMYA0VDOJ07CV`.
- Current customer flow conclusion: cart→checkout→order confirmation→orders/tracking works after address per-user setup + phone fill. Demo-load customer address and phone prefill are current gaps.

### 8.3 Farmer current flow

- Farmer product add UI current worked.
- Added `Audit Tomato` with:
  - ownerId `demo-farmer`
  - harvestDate `2026-12-30`
  - farmingMethod `Organic`
  - fertilizerUsed `Neem oil`
  - certification `Audit demo certification`
  - batchNumber `AUDIT-BATCH-1`
  - packingDate `2026-12-30`
- Farmer Products current showed `Audit Tomato`, 25 kg, Active.
- Current issue modal opened from Farmer Orders.
- Current issue submit automation did not complete; details/category/submit current interaction remains `not tested`.
- Farmer earnings payment tracker/fee transparency current interaction not completed.

### 8.4 Current report corrections

- Demo load/reset row should change from `Not tested current` to `Current UI tested`.
- Demo reset risk remains: default app keys recreate.
- Customer flow current should change from `Not tested current` to `Partially tested current`:
  - add cart: tested
  - checkout: tested
  - order confirmation: tested
  - orders/tracking: tested
  - wishlist current interaction: not completed
  - search/filter/sort current interaction: not completed
- Farmer flow current:
  - new product trace fields: tested
  - issue: modal opened, submit not completed
  - earnings/payment tracker/fee: not tested
- Current issue submit automation:
  - select/textarea current interaction did not reliably submit
  - `kisansetu_disputes` remained unchanged
  - submit current remains `not tested`
- Bulk RFQ current route check:
  - current customer session redirected `/customer-dashboard/post-requirement` to `/customer-dashboard/overview`
  - Post Requirement is bulk-only; current bulk session not switched in this pass
  - RFQ post/quote/accept/order/shipment current remains `not tested`
- FPO/RFQ/route optimizer/demand/QR/Hindi remain `not tested current` unless prior browser evidence is explicitly described as earlier session evidence.

### 8.6 Crop image current browser evidence

- Root cause:
  - `generateProductImage` Vegetables array had only one Unsplash ID `1540420773420-3366772f4999`
  - that URL is salad bowl
  - every vegetable generated with same URL
- Product Details current:
  - current product `Desi Tomato` bad salad-bowl URL replaced by crop-specific local SVG
  - main image `naturalWidth:640`, `naturalHeight:420`
  - main source text contained `Desi Tomato`, red tomato shape
- Similar Products current:
  - Onion source crop-specific local SVG (brown onion)
  - Cauliflower source crop-specific local SVG (white cauliflower clusters)
  - Potato source crop-specific local SVG (brown potato)
  - lazy images naturalWidth remained 0 before scroll; source URLs were correct crop-specific data URIs
- Marketplace current:
  - ProductCard source helper now replaces known salad-bowl URL with crop-specific local SVG
- Current conclusion:
  - salad-bowl URL no longer used for known bad vegetable source
  - crop-specific local SVG for Tomato/Onion/Cauliflower/Potato and major crops
  - working non-bad URLs preserved
  - onError fallback also crop-specific

### 8.5 Product storage migration — current browser evidence

- Old format 8 products, version key absent:
  - current marketplace loaded 320 seed products
  - version set to `"2"`
  - seed prices displayed correctly (`₹38/kg`, `₹72/kg`, etc.)
- Old format 8 products, version `2`, `pricePerKg` fields:
  - current marketplace kept 8 saved products
  - saved count remained 8
  - `Old 0` normalized to `price:31`, `pricePerUnit:31`
  - marketplace displayed `₹31/kg`
- Farmer-owned product, version absent, `ownerId/farmerId`, `pricePerKg:57`:
  - current marketplace loaded seed products + owner product
  - saved count `321`
  - owner product preserved
  - owner normalized to `price:57`, `pricePerUnit:57`
  - marketplace body contained `Farmer Owned`
- Current conclusion:
  - version mismatch reloads seed
  - farmer-owned products preserve/normalize
  - old `pricePerKg` current code normalizes
  - invalid non-owner saved product behavior current code: seed reload
  - invalid farmer-owned price current code: preserve with normalized `0`; current browser not tested for invalid owner.
