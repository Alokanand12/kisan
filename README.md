# KisanSetu

KisanSetu is a frontend-only agriculture marketplace prototype for discovering farm products and demonstrating buyer, farmer, admin, and logistics workflows.

## Problem statement

Small and regional growers can be hard for households and bulk buyers to discover, while buyers may lack clear product, seller, and order information. KisanSetu demonstrates a shared marketplace experience intended to make those interactions easier to explore.

## Proposed solution

The prototype brings seeded product listings, role-based dashboards, local order and shipment demonstrations, and clearly labelled planning tools into one React application. It is a hackathon/demo concept, not a live commerce or agricultural-advisory service.

## Features

- Searchable marketplace with 320 seeded product records across six categories.
- Product details, cart, wishlist, comparison, and simulated checkout.
- Customer dashboard with local order history, tracking previews, notifications, and reviews.
- Farmer dashboard for product and inventory management, sales views, profit estimation, and illustrative AI tools.
- Admin pages for users, products, orders, reviews, reports, and settings.
- Logistics pages for dispatch, partners, routes, shipments, tracking, and delivery analytics.
- Mandi comparison, crop calendar, profit calculator, QR-based sample traceability, multilingual help, and other special-feature demonstrations.
- Shared Light/Dark theme and English/Hindi language preference.

Prices, forecasts, crop guidance, traceability journeys, order/payment flows, and logistics records are illustrative demo data. They are not live market feeds, verified advice, real payments, or GPS tracking.

## Technology

- React 19 and JavaScript
- Vite 8
- React Router 7
- Context API and browser `localStorage`
- Recharts, Framer Motion, Lucide icons, and `qrcode.react`
- Standard CSS

## Project structure

```text
src/
  components/   Shared UI, marketplace, dashboards, AI, admin, and logistics
  context/      Authentication, products, cart, orders-related state, theme, and language
  data/         Seeded product catalog
  locales/      English and Hindi strings
  pages/        Route-level pages and special-feature modules
  utils/        Demo calculations, validation, storage, and data helpers
scripts/        Catalog validation
public/         Static assets and hosting fallback configuration
```

## Requirements and setup

Use a Node.js release supported by the installed Vite 8 version and npm.

```powershell
npm ci
npm run dev
```

Vite prints the local URL after startup. For a production build and local preview:

```powershell
npm run build
npm run preview
```

## Validation commands

```powershell
node scripts/validateData.js
npm run lint
npm run build
```

There is no automated test script configured in `package.json`. The catalog validator checks the seeded category totals; the lint command currently reports warnings that are listed in [QA_REPORT.md](./QA_REPORT.md).

## Demo access

The app seeds a local demo administrator from `src/context/AuthContext.jsx`. Any seeded credentials are hard-coded in client code and are public demo values, not secrets or production authentication. Do not reuse them, deploy them, or store real user data in this prototype.

## Frontend-only limitations

- Authentication and role checks run in the browser; they are not secure authorization.
- Products, accounts, addresses, cart, orders, notifications, reviews, and logistics data use local browser storage and are not shared across devices.
- Checkout and payment options do not charge money.
- AI-like results, crop guidance, prices, and returns are deterministic demonstrations, not live forecasts or guaranteed outcomes.
- QR traceability links show a sample journey; they do not prove product origin, quality, or certification.
- Images use remote Unsplash URLs where available and may require network access; local fallbacks are provided for key product views.
- Static-host fallback configuration is included, but deployment has not been performed or verified.

## Screenshots

No product screenshots are currently committed. Capture current pages from the running demo before adding presentation images here.

## Suggested hackathon demo flow

1. Introduce the marketplace on the home page.
2. Search products and view a product detail page.
3. Show farmer product and inventory management.
4. Demonstrate customer cart, simulated checkout, order history, and tracking.
5. Explore the simulated AI insights and farmer tools.
6. Show logistics dispatch and shipment workflows.
7. Review admin management pages.
8. Finish with traceability, English/Hindi switching, and the profit calculator.

## Future scope

A production system would need a secure backend and identity provider, server-side role authorization, transactional inventory and order processing, a real payment provider, verified market and agronomy data, reliable image hosting, and deployment/security review.

See [QA_REPORT.md](./QA_REPORT.md) for the latest verification scope and known limitations.
