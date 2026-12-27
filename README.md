# Apna Menu: WhatsApp Digital Menu

[![CI](https://github.com/devendraO1/whatsapp-digital-menu/actions/workflows/ci.yml/badge.svg)](https://github.com/devendraO1/whatsapp-digital-menu/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A QR-code digital menu for small food businesses such as tea stalls, cafes and street-food shops. The owner builds a menu in a dashboard and prints a QR code. Customers scan it, browse the menu, build a cart and send the order to the shop on WhatsApp. There is no app to install, no payment gateway and no customer login.

## Screenshots

| Vendor dashboard | Customer menu | Cart and checkout |
| :---: | :---: | :---: |
| <img src="docs/screenshots/admin-dashboard.png" width="460" alt="Vendor dashboard with QR code and menu items"> | <img src="docs/screenshots/customer-menu.png" width="200" alt="Customer menu on a phone"> | <img src="docs/screenshots/cart-checkout.png" width="200" alt="Cart drawer with name, table number and order button"> |

## How it works

```mermaid
flowchart LR
  A[Vendor builds the menu<br/>in the dashboard] --> B[Downloads the QR code<br/>or copies the link]
  B --> C[Customer scans it<br/>and opens the menu]
  C --> D[Adds items to the cart,<br/>enters name and table]
  D --> E[Taps Order via WhatsApp]
  E --> F[WhatsApp opens with<br/>the order pre-filled]
```

The pre-filled message the shop receives looks like this:

```text
*New Order from Rahul* 📝
📍 Table: 5
--------------------------
• 2 x Masala Chai (₹25)
• 1 x Samosa (2pcs) (₹40)
--------------------------
*Total: ₹90*
```

## Features

**Vendor dashboard** (`#/admin`)
- One-click demo shop with sample items
- Add and delete items, with categories
- In stock / sold out toggle per item
- Edit store name and WhatsApp number
- Download the QR code as a PNG, or copy the menu link

**Customer menu** (`#/menu/<shop-slug>`)
- Mobile-first layout with category tabs
- Cart drawer with quantity controls and a running total
- Name (required) and table number (optional)
- Cart survives page reloads, and stays in sync with the menu: items the vendor marked sold out or deleted are dropped, and prices are refreshed

## Tech stack

React 19, TypeScript (`strict`), Vite 6, Tailwind CSS 3, React Router 7 (`HashRouter`), `qrcode.react`. The Inter font is self-hosted through Fontsource, so the built app makes no third-party requests.

## Run locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/devendraO1/whatsapp-digital-menu.git
cd whatsapp-digital-menu
npm install
npm run dev
```

Vite prints the address in the terminal, usually `http://localhost:5173/`. Open that exact address and click **Initialize My Shop**. Then use **Preview Menu** to see what a customer sees.

If the page does not load:
- `localhost` means your own computer. The address only works while `npm run dev` is running there, so it cannot be opened from GitHub, another device or a copied link.
- If port 5173 is busy, Vite uses the next free one. Always use the address from the terminal.
- The menu link and QR code in the dashboard also point to `localhost` while you run locally, so a phone cannot open them. See the first limitation below.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run build` | Type-check, then create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

```text
components/
  AdminDashboard.tsx   vendor dashboard: items, QR code, shop settings
  MenuPage.tsx         customer menu with category tabs and cart button
  CartDrawer.tsx       cart, customer details and the WhatsApp checkout link
  Layout.tsx           header and footer
contexts/
  ShopContext.tsx      loads a shop by slug, holds and syncs the cart
services/
  storageService.ts    the only file that touches localStorage
types.ts               Shop, MenuItem, CartItem
index.tsx              app entry and routes
```

## Design decisions

- **`HashRouter` and a relative `base`.** The app is fully static and works under any sub-path, such as `/whatsapp-digital-menu/` on GitHub Pages, without server rewrite rules.
- **One storage seam.** Pages never call `localStorage` directly. They go through `storageService`, whose methods are already `async`, so a real backend can replace that single file without touching the UI.
- **Dashboard and customer menu share one data source.** An earlier version read the customer menu from a different backend than the dashboard wrote to, so a menu link could never load. Both sides now use `storageService`.
- **The cart is reconciled with the menu on every load.** A saved cart can otherwise contain sold-out items, deleted items or old prices.

## Known limitations

- **Data lives in the browser (`localStorage`).** A menu link only works in the browser where the shop was created. A customer opening it on their own phone sees "Menu not found". This is a front-end prototype, not a deployable product, until there is a backend (see the roadmap).
- No dashboard login. Anyone who can open `#/admin` can edit that browser's menu.
- One shop per browser, and the currency is fixed to ₹.
- The demo shop uses a placeholder WhatsApp number (`919876543210`). Change it under **Edit Info** before testing a real order.
- No automated tests in the repository yet. CI type-checks and builds.

## Roadmap

- [ ] Backend (for example Firebase or Supabase) behind `storageService`, so menu links work on any device
- [ ] Vendor authentication
- [ ] Unit tests for the cart logic and `storageService`, plus one end-to-end test of the order flow
- [ ] Edit existing items, item photos, and a configurable currency
- [ ] Order history for the vendor

## Deploy to GitHub Pages

`.github/workflows/deploy.yml` builds the app and publishes it on every push to `main`. One-time setup: in the repository go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

## License

[MIT](LICENSE)
