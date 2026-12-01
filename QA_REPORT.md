# KisanSetu QA Report

## Summary

KisanSetu is a frontend demonstration using React, local storage, and sample data. The audit verified the core buyer checkout path, representative customer/farmer/admin/logistics pages, responsive layouts, and theme toggle. No public deployment was performed.

## Verified

- `node scripts/validateData.js` passed: all 320 marketplace products remain, with 60 each in Vegetables, Fruits, Grains, Pulses, and Spices, plus 20 Dairy Products.
- `npm run build` passed. Vite still reports large chunks: the initial JS chunk is about 717 kB and the Recharts Cartesian chart chunk is about 405 kB (uncompressed).
- `npm run lint` completed with 199 warnings and no errors. There is no configured test script or automated unit/E2E test suite.
- `git diff --check` passed.
- Browser buyer flow: registered a synthetic customer, saved a default address, added one tomato to cart, and placed a simulated order. The order appeared in confirmation/history/tracking, cart cleared, stock decreased once (120 to 119), and exactly one “Order Placed” notification was recorded.
- The order generated one matching local demo shipment; buyer tracking read its shared status and reference. No carrier/GPS service was used.
- Admin sign-in and dashboard loaded; the dashboard showed the shared 320-product catalog and the newly created local demo order. The Admin navigation item is present.
- Login requires the selected account role; mismatched credentials were rejected, while the matching demo-admin role signed in successfully.
- Registration lists all 28 Indian states and 8 Union Territories. City/district suggestions update with the selected state, reset when the state changes, and allow a custom locality.
- Synthetic farmer registration opened the Farmer Dashboard successfully. No farmer-owned products or farmer order records were created in this test.
- Light/Dark theme toggling worked on the logistics dashboard and was returned to Light Mode.
- Admin logistics responsive checks at 375, 390, 768, 1366, 1499, 1535, 1536, and 1920 px showed no document-width overflow after the layout fix. The mobile sidebar opened within the viewport. At 1366 px, navbar links and the Admin entry are visible alongside the menu button; the compact menu remains for smaller screens.
- Earlier browser checks also verified Marketplace rendering and a horizontally scrollable customer orders table at mobile width.

## Fixes and stabilization

- Corrected nested dashboard route rendering and buyer-role routing.
- Fixed marketplace price reads, cart context usage, quantity/stock validation, and checkout navigation.
- Connected checkout to shared local product inventory; revalidated stock before submission, decremented inventory once per order, and prevented repeat submissions.
- Centralized order ID and success notification creation in Checkout; PaymentMethod now honors the selected address without creating duplicate success records.
- Fixed saved-address submission and customer order-history rendering/status display.
- Fixed registration role selection from the URL and missing registration translations.
- Added role matching on sign-in and dependent state/city selectors using a complete list of Indian states and Union Territories.
- Lazy-loaded route pages to reduce the initial JS bundle.
- Added local image fallbacks and static-host SPA fallback configuration.
- Kept primary navbar links visible at medium desktop widths, added the Admin entry to the guest mobile menu, and contained the off-canvas logistics sidebar so it does not expand the document width.
- Updated the project README for the current prototype and demo limitations.

## Limitations

- Authentication, the seeded admin account, addresses, carts, orders, notifications, and shipments are browser-local demo data—not secure or shared across devices. Do not use the seeded credentials for production.
- Payment is simulated; no real transaction or payment provider was tested.
- AI forecasts, prices, logistics, and other sample estimates are illustrative. No live market, carrier, or GPS data is connected.
- Some Unsplash images depend on external network access; fallback behavior is available, but image availability is not guaranteed.
- City/district dropdown values are useful suggestions, not exhaustive gazetteer data; users can enter a locality not listed.
- QR rendering is part of the demo, but camera scanning/decoding was not independently verified in this audit.
- Not every feature, route, language string, or device/browser combination was exhaustively tested. Accessibility auditing and performance profiling were not run.
- The production build still has a large-chunk advisory. Deployment configuration was not validated against a live hosting account.

## QA data

Synthetic customer, farmer, address, order, notification, and shipment changes were removed by restoring the browser's original local-storage snapshot. No QA test account or order remains in that browser profile.
