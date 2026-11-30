# KisanSetu QA Report

## Summary

The blank Marketplace and role-dashboard routing issues are fixed. Marketplace products now render independently of the Home page, nested dashboard routes render their child pages, and the customer cart-to-order journey persists demo orders to local storage. QA also found and fixed saved-address form submission and customer order-history rendering defects.

This is a frontend demonstration, not a production-ready commerce service. No public deployment was performed.

## Verified

- `node scripts/validateData.js` — passed; 320 product records across the requested category counts: 60 Vegetables, 60 Fruits, 60 Grains, 60 Pulses, 60 Spices, and 20 Dairy Products.
- `npm run build` — passed. Vite emitted a bundle-size advisory (JavaScript approximately 1.99 MB and CSS approximately 494 KB before gzip).
- `npm run lint` — completed successfully with 453 workspace warnings and no errors.
- `git diff --check` — passed.
- Browser: Marketplace displayed 320 products, with visible names and unit prices.
- Browser: customer registration opened the customer dashboard; the cart displayed the selected product and price.
- Browser: adding a saved address, submitting checkout, showing an order confirmation, and finding that order in customer order history all worked. The order used a synthetic QA customer/address and simulated payment only.
- Browser: farmer and customer/bulk-buyer dashboard routes were previously verified to render their respective dashboard content.
- Browser at 375 px wide: customer sidebar opened from the header menu; the orders table is now horizontally scrollable instead of being clipped.
- Some Unsplash requests were blocked during an earlier browser pass; a later order-history image loaded successfully. Product-card, product-detail, cart, and order-history views now have local SVG fallbacks, but external image availability remains network-dependent.

## Fixes made during QA

- Rendered nested protected-route outlets and corrected buyer-role dashboard routing.
- Fixed a Marketplace price-filter variable reference and normalized product-price reads across catalog, detail, cart, and checkout views.
- Aligned cart consumers with the cart context API; ensured quantities, totals, units, and stock metadata are handled consistently.
- Fixed the missing Review provider and checkout hook imports.
- Fixed customer cart checkout navigation and provided a working customer sidebar logout action and mobile menu.
- Connected the saved-address submit button to its form.
- Fixed order ID generation, saved demo orders with a `Processing` status, displayed persisted orders in order history, and corrected the order status badge lookup.
- Added local image fallbacks for product and order views.
- Added static-host SPA fallback rules for Vercel and Netlify.

## Remaining limitations / release blockers

- Authentication, seeded admin behavior, addresses, carts, and orders are client-side demo data; they are not secure or shared between users/devices. Replace them with a production identity provider and backend before release.
- Payment choices are explicitly simulated. No payment gateway or real transaction was tested.
- Customer dashboard overview statistics and some order-history rows remain mock data; seeded/demo rows appear alongside persisted local demo orders.
- Product imagery depends on external Unsplash URLs. Network requests were blocked during this run, so only fallback behavior could be exercised.
- No automated unit, integration, or end-to-end test suite is configured. Accessibility auditing and performance profiling were not run.
- The production build has a large-chunk advisory; consider code splitting before release.
- Deployment configuration was prepared but not deployed or validated against a live hosting account.

## QA data note

Browser testing used synthetic QA customer/address/order values. Browser storage is local to that test browser; remove those test records before using the same browser profile for demonstrations.
