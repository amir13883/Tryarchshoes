# TRIARCH — luxury footwear storefront & atelier console

A frontend-only React site for the TRIARCH footwear house: a full storefront plus an admin dashboard at `/admin`.
There is no backend and no database. All data lives in React state and is persisted to the browser's `localStorage`,
so every change made in the admin shows up on the storefront immediately (and in other open tabs).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build locally
```

Requires Node 20.19+ or 22.12+.

## Try it

| Where | What to do |
|---|---|
| `/` | Browse the home page, the Men / Women / Kids departments and the New Arrivals / Summer / Winter collections |
| `/shop` | Search, filter (style, size, colour, price, department, collection, in stock), sort, load more |
| Any product | Pick a colour and size; sold-out sizes are disabled. *Rosa Metallic Pump* is deliberately sold out |
| Checkout | Test card **4242 4242 4242 4242**, any future expiry, any CVC. PayPal and Apple Pay are simulated |
| Promo codes | **TRIARCH10** (10% off), **WELCOME15** (15% off) |
| `/track-order` | Use an order number and its email; the page offers a demo order to try |
| `/login`, `/register` | Any valid email with a 6+ character password signs you in (no real authentication) |
| `/admin` | Dashboard, products, categories & collections, inventory, orders and customers |

### Admin highlights

- **Products**: add, edit, duplicate, publish/unpublish, delete (single or bulk); images from the bundled library,
  a pasted URL or an upload from your computer (compressed and stored locally); live card preview; CSV export.
  The *View* button opens drafts in a preview mode with a "Draft preview" banner.
- **Choosing where a product appears**: in the product form, the *Categories* card sets one department
  (Men, Women, Kids…) and any number of collections (New Arrivals, Summer, Winter…). New products start
  in New Arrivals; untick it to leave them out. *+ New department* and *+ New collection* create a category
  without leaving the form. In the product list, select products and use *Categories…* to add them to a
  collection, remove them from one, or move them to another department.
- **Categories & collections**: add, rename, re-slug, reorder, hide or show, change hero imagery, pick a collection's products.
  Hidden categories leave the navigation and their page.
- **Empty catalogue**: deleting every product keeps the site intact. Product rows on the home page are hidden,
  category pages show a "New pieces arriving soon" message, and the admin offers *Add product*.
- **Inventory**: edit pairs per size inline, +5 restock, low-stock and sold-out filters, CSV export.
- **Orders**: status tabs, search, fulfilment actions that update the customer's tracking page,
  cancel and refund (pairs go back to stock), CSV export.
- **Customers**: lifetime value, order history, tier and client notes, CSV export.
- **Reset demo data** (in the admin sidebar) restores the original catalogue, orders and customers.

## Deploying

This is a single-page app, so the host must serve `index.html` for every route (for example `/admin` or `/product/...`).
`public/_redirects` (Netlify) and `vercel.json` (Vercel) already do this. On other static hosts, add the equivalent
"rewrite all paths to /index.html" rule.

Because data is stored in each visitor's browser, admin changes are visible only in that browser.
A shared catalogue would need a backend, which is out of scope for this frontend-only build.

## Project structure

```
src/
  admin/          admin dashboard (lazy-loaded): Dashboard, Products, ProductForm, Categories, Inventory, Orders, Customers
  components/     brand (logo), layout (header, footer, drawers), product (cards, listing, rails), ui primitives
  context/        StoreContext (catalogue, categories, orders, customers), ShopContext (cart, wishlist, session), toasts
  data/           seed catalogue, categories, orders and customers
  hooks/          usePersistentState (localStorage + cross-tab sync), useInView
  pages/          storefront pages
  utils/          formatting and catalogue helpers
public/assets/    product and editorial photography (men, women, kids, summer, winter, banners) and the brand logo
```

Built with React 19, Vite, React Router, Tailwind CSS v4 and Lucide icons.

## Image credits

Product and editorial photography comes from [Unsplash](https://unsplash.com) under the
[Unsplash License](https://unsplash.com/license). Photos showing other brands' logos were excluded.
Per-file sources are listed in `public/assets/CREDITS.md`. The TRIARCH logo was supplied by the brand.
