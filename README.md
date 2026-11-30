# KisanSetu

KisanSetu is a React/Vite demonstration marketplace connecting farmers with household and bulk buyers. It includes public product browsing, farmer and buyer dashboards, a cart and simulated checkout, and admin/logistics preview areas.

## Application status

This repository currently contains a frontend prototype. Product listings are seeded in the client, and demo accounts, cart contents, addresses, notifications, and orders are stored in the browser's `localStorage`. There is no production backend, multi-user persistence, secure authentication service, or live payment integration.

## Requirements

- Node.js compatible with the installed Vite version
- npm

## Run locally

```powershell
npm ci
npm run dev
```

Vite prints the local development URL after startup.

## Validate and build

```powershell
node scripts/validateData.js
npm run lint
npm run build
```

`npm run build` writes the production bundle to `dist/`. The build currently reports a large JavaScript chunk advisory; see [QA_REPORT.md](./QA_REPORT.md). There is no automated test script configured in `package.json`.

## Main routes

- `/` — home page
- `/marketplace` — searchable seeded product catalog
- `/product/:id` — product details
- `/login` and `/register` — demo authentication
- `/farmer-dashboard` — farmer tools
- `/customer-dashboard/*` — customer and bulk-buyer dashboard
- `/checkout` and `/order-confirmation` — simulated order flow
- `/admin/*` — admin preview pages

Protected dashboards require a locally registered demo account with the matching role. The app seeds a demo admin account in client code; that behavior and all client-side credentials must be replaced before any public production use.

## Data and images

The bundled catalog contains 320 seeded products: 60 each in Vegetables, Fruits, Grains, Pulses, and Spices, plus 20 Dairy Products. Run `node scripts/validateData.js` to check the category totals. Product images use external Unsplash URLs where available, with an in-app SVG fallback; external image availability depends on the viewer's network.

New demo orders are marked as processing and saved only in the current browser. Checkout offers simulated cash-on-delivery and online-payment options; no payment is collected.

## Static hosting preparation

The repository includes SPA fallback rules for Vercel (`vercel.json`) and Netlify (`public/_redirects`) so direct navigation to client-side routes can serve `index.html`. For static hosting, build the app and publish the `dist/` directory. These files prepare routing only; no hosting account, environment configuration, or deployment has been provisioned.

Review [QA_REPORT.md](./QA_REPORT.md) for what was verified and the remaining production limitations.
