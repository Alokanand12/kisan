# KisanSetu

KisanSetu is a frontend-only React + Vite prototype for PS 26033. It demonstrates a direct farm marketplace with farmer, customer, bulk buyer, FPO, admin, logistics, traceability, and impact workflows.

## PS 26033 mapping

- Direct farm-to-buyer discovery and marketplace browsing
- Farmer listings, inventory, sales, and traceability information
- Customer/bulk buyer orders, RFQs, quotations, and acceptance
- FPO member management and collective lots
- Admin operations, reports, notifications, and local settings
- Logistics shipment status, partners, dispatch, routes, and analytics
- Impact/trust views and illustrative planning tools

## Features

- Searchable marketplace, product details, cart, wishlist, checkout simulation, and order history
- Role dashboards for farmer, customer, bulk buyer, FPO, admin, logistics, and impact
- Local RFQ/quote flow, FPO members, collective lots, reviews, disputes, and verification entries
- Traceability fields and sample QR journey
- English/Hindi language switching and light/dark theme
- Admin Settings demo seed/load/reset controls
- Illustrative AI insights, demand intelligence, mandi comparison, crop calendar, and calculators

## Run

Use a Node.js release supported by the installed Vite version.

```powershell
npm ci
npm run dev
npm run build
npm run preview
```

## Demo accounts

These are public browser-demo credentials only:

| Role | Email | Password |
|---|---|---|
| Farmer | farmer@demo.local | demo123 |
| Customer | customer@demo.local | demo123 |
| Bulk Buyer | bulk@demo.local | demo123 |
| FPO | fpo@demo.local | demo123 |
| Admin | admin@demo.local | demo123 |

The Login page shows all five in a collapsible “Demo accounts” card. Admin Settings → Load Demo Data creates these accounts and ready local demo state. Reset Demo Data removes all `kisansetu_*` localStorage keys.

## Honest prototype note

KisanSetu is a frontend prototype, not a production commerce platform. Demo data and browser `localStorage` are used. Authentication and role checks run in the browser. There is no live backend/database, real payment gateway/payouts, live mandi/e-NAM API, verified SMS/WhatsApp, production authorization, or real logistics tracking. Prices, forecasts, guidance, traceability journeys, disputes, and analytics are illustrative.

Plaintext passwords are retained only for the five public demo accounts. Newly registered browser accounts store a non-plaintext hash in localStorage; this is still not production authentication.

## Production roadmap

- Secure backend/database with transactional inventory and orders
- Real identity provider, server-side RBAC, secure password/session handling
- Live mandi/e-NAM and agricultural data APIs
- Payment gateway, refunds, payouts, invoicing, and reconciliation
- Verified SMS/WhatsApp/OTP notifications
- Real logistics/carrier APIs and GPS tracking
- Production monitoring, audit logs, backup, privacy, and security review

## Project structure

```text
src/
  components/  Shared UI, dashboards, admin, logistics, marketplace
  context/     Auth, products, cart, reviews, theme, language, logistics
  data/        Seeded product catalog and demo account helpers
  pages/       Route-level pages and tools
  utils/       Storage, RFQ, demo seed, dashboard data helpers
public/        Static assets and SPA fallback
```

## Validation

```powershell
node scripts/validateData.js
npm run lint
npm run build
npm run preview
```
