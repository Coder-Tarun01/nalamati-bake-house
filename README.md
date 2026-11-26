# Premium Artisanal Bakery & Patisserie Website

A high-end, responsive web application engineered for artisanal bakeries and patisseries. Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Lucide Icons**, delivering an editorial aesthetic, smooth animations, and interactive WhatsApp-driven ordering.

---

## 🎨 Design System & Palette

* **Warm Cream**: `#FFF8EF` (Primary background and canvas)
* **Chocolate Brown**: `#3B2118` (Primary typography and luxury contrast)
* **Caramel Gold**: `#C89555` (Artisanal accents and highlights)
* **Soft Beige**: `#EADCCB` (Delicate borders and secondary cards)
* **Deep Burgundy**: `#751F2B` (Special badges, focal CTA accents)
* **White**: `#FFFFFF` (Elevated product cards and modals)
* **Typography**: Editorial serif headings (`Playfair Display`) paired with a modern sans-serif body (`Plus Jakarta Sans`).

---

## 🗺 Pages & Routing

The site is served as a multi-page application with real, shareable URLs. Routing uses a small
in-house History API router (`frontend/src/router/`) instead of an extra dependency. Page
components live in `frontend/src/pages/`.

| Route | Page component | Content |
| --- | --- | --- |
| `/` | `pages/HomePage.tsx` | Hero, page shortcuts, Why Choose Us, closing CTA |
| `/about` | `pages/AboutPage.tsx` | Bakery story, storefront, craft pillars, Why Choose Us |
| `/products` | `pages/ProductsPage.tsx` | Full catalogue with search, category and dietary filters |
| `/gallery` | `pages/GalleryPage.tsx` | Filterable photo gallery with lightbox |
| `/testimonials` | `pages/TestimonialsPage.tsx` | Customer reviews and rating summary |
| `/contact` | `pages/ContactPage.tsx` | Contact cards, map, hours, validated inquiry form |
| `/order-bag` | `pages/OrderBagPage.tsx` | Two-column order bag: editable item list + sticky order summary and checkout |
| `/checkout` | `pages/CheckoutPage.tsx` | Delivery details form (left) + order summary (right) + Place Order → WhatsApp |
| `/terms` | `pages/TermsPage.tsx` | Terms & conditions **plus** the refund/cancellation policy (in-page anchors) |
| anything else | `pages/NotFoundPage.tsx` | Friendly 404 with links back to every page |

### How it works

* `frontend/src/router/routes.ts` is the single source of truth for every page: path, navbar label,
  document title, meta description and whether it appears in the navbar. Navbar, footer,
  breadcrumbs and the 404 page all read from it, so adding a page means editing one array.
* `frontend/src/router/Router.tsx` exposes `RouterProvider`, `useRouter()` and `<Link to="...">`.
  `<Link>` renders a real `<a href>` (so middle-click, new tabs, crawlers and right-click
  "copy link" all work) and upgrades the click to a client-side push state navigation.
* Each route change scrolls to the top, remounts the page (clean filter/form state), plays a
  short fade-in and updates `document.title`, the meta description and the Open Graph /
  Twitter tags.
* Legacy anchors from the old single-page version (`/#products`, `/#gallery`, ...) are
  redirected to their new pages automatically.
* `/order-bag` is a utility page (`inNav: false`) reached from the shopping-bag icon in the
  header and the "View Order Bag" action in the mobile menu. It replaces the old slide-out
  cart drawer. Its **Proceed to Checkout** button routes to `/checkout`, where the delivery
  details are collected and **Place Order** sends the full order (items + address) to
  WhatsApp. `/checkout` and `/terms` are also `inNav: false`. The refund policy lives inside
  the terms page (`/terms#refund-policy`) and the old `/refund-policy` URL redirects there.

### Checkout flow

`Products → Add to Bag → /order-bag → /checkout → Place Order (WhatsApp)`

The checkout form collects Name, Email (optional), H.No, City, State, Pincode, Landmark and
Mob Number, validates them client-side, requires agreement to the Refund Policy, and then
opens WhatsApp with a formatted message including customer details, delivery address, every
line item with its options and the estimated total. No payment is taken on the site.

### Hosting notes (important)

Because the URLs are clean paths, the host must serve `index.html` for unknown paths
(SPA / History API fallback). Vite already does this for `npm run dev` and `npm run preview`.

This repo ships `frontend/public/_redirects`, which Vite copies to `dist/_redirects` so
**Netlify works out of the box** (no dashboard settings needed):

```text
/*    /index.html   200
```

Other hosts:

```text
# Vercel (vercel.json)
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }

# Apache (.htaccess in dist)
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

---

## ✨ Features & Architecture

### 1. Sticky Navigation (`Navbar.tsx`)
* Delivery notice above the navigation: *"Delivery charges may vary depending on your location. Please contact us directly for delivery details and applicable charges."* (repeated in the footer and in Terms & Conditions → Shipping & Delivery).
* Brand logo with artisanal emblem.
* Page navigation (`Home`, `About`, `Our Products`, `Gallery`, `Testimonials`, `Contact`) with automatic active-page highlighting.
* Direct **Click-to-Call** and **WhatsApp quick chat**.
* **Order Bag / Cart Icon** with live badge count.
* Full-featured responsive slide-out mobile drawer with quick actions.

### 2. Full-Width Editorial Hero (`Hero.tsx`)
* Official Headline: *"Freshly Baked Happiness, Made With Love."*
* Supporting text: *"Discover delicious cakes, pastries and freshly baked treats crafted to make every celebration special."*
* Dual Primary CTAs: **Explore Our Menu** and **Order on WhatsApp**.
* Quick custom cake inquiry trigger.
* 4 Artisanal Trust Badges (*"Baked at Dawn"*, *"100% Real Cocoa"*, *"Eggless Options"*, *"Same-Day Delivery"*).
* Multi-layered dessert imagery with signature badge and floating bakery cards.

### 3. About the Bakery (`About.tsx`)
* Split editorial layout.
* **Storefront Reference Photo Placeholder**: Dedicated framed showcase clearly marked as a storefront placeholder ready to receive the bakery's actual storefront photograph.
* Master pastry chef visual and pure ingredients seal (*"100% Real Butter & Cocoa"*).
* 4 Craft Pillars: *Fresh Ingredients*, *Quality & Taste*, *Customer Satisfaction*, and *Custom Orders*.

### 4. Product Catalogue (`Products.tsx`)
Supports all 9 requested categories:
1. **Birthday Cakes**
2. **Wedding Cakes**
3. **Custom Cakes**
4. **Pastries**
5. **Cupcakes**
6. **Cookies**
7. **Biscuits**
8. **Desserts**
9. **Other Bakery Specials**

**Features:**
* Responsive category tabs with horizontal scrolling on mobile.
* Instant search query bar (filters by cake name, flavor, or description).
* Dietary quick toggles (`🌱 Eggless Available` and `⭐ Best Sellers`).
* Dual-action buttons on every card:
  * **Order Now**: Opens the WhatsApp order configuration modal.
  * **Add to Bag (+)**: Adds item to the Order Bag with animated confirmation, then open the dedicated **Order Bag** page from the header bag icon.

### 5. WhatsApp Order Modal (`WhatsAppOrderModal.tsx`)
* Size / portion / weight selector (e.g. 500g, 1 kg, 2 kg, Box of 6/12).
* Interactive **Eggless / Vegetarian** toggle.
* Custom inscription input for cakes (e.g. *"Happy 30th Birthday Lucas!"*).
* Preferred delivery or pickup date & time.
* Special dietary / preparation notes.
* **Live WhatsApp Message Preview**: Previews formatted text in real-time before sending.
* Opens `https://wa.me/[phone]?text=[encoded_message]` with 1-click.

### 6. Custom Cake Inquiry Modal (`CustomCakeModal.tsx`)
* Opened from the hero, the navbar, the mobile menu, the home page CTA and the empty Order Bag.
* **Interactive Custom Cake Inquiry Modal**:
  * Occasion selector, guest count / weight tier selector.
  * Flavor profile selector (Belgian Dark Ganache, Bourbon Vanilla Berry, Lotus Biscoff, Red Velvet, etc.).
  * Eggless sponge option, cake inscription, target celebration date, customer contact details, and reference photo instructions.

### 7. Why Choose Us (`WhyChooseUs.tsx`)
* 6 premium feature cards with hover animations:
  1. *Freshly Prepared* (Small artisanal sunrise batches).
  2. *Quality Ingredients* (Pure butter, Belgian cocoa, unbleached flours).
  3. *Delicious Taste* (Carefully balanced sweetness and crumb).
  4. *Beautiful Designs* (Hand-piped florals and modern finishes).
  5. *Customer Satisfaction* (Attentive celebration care).
  6. *Special Orders* (Bespoke theme cakes and dietary options).

### 8. Photo Gallery & Lightbox (`Gallery.tsx` & `GalleryLightbox.tsx`)
* Filterable masonry grid: *All*, *Birthday Cakes*, *Chocolate Cakes*, *Pastries*, *Bakery Items*, *Custom Designs*, *Storefront*.
* Interactive Lightbox with high-resolution view, category tags, detailed descriptions, and a direct *"Inquire About This Design on WhatsApp"* button.

### 9. Customer Testimonials (`Testimonials.tsx`)
* 4 sample customer reviews across wedding, birthday, and morning pastry orders.
* Transparent placeholder notice: `*Sample customer testimonials — placeholders ready to be updated with actual customer reviews.*`

### 10. Contact & Location (`Contact.tsx`)
* Click-to-call phone desk link.
* WhatsApp direct chat.
* Physical address and "Get Directions" link.
* Opening hours with live *"Ovens Active"* indicator.
* Responsive embedded Google Maps iframe placeholder.
* Validated contact form that sends the completed inquiry straight to WhatsApp (no server or email setup required).

### 11. Business Details (single source of truth)
* Brand name, tagline, phone/WhatsApp numbers, address, email, currency symbol, opening hours, socials and SEO metadata all live in `frontend/src/config/bakeryConfig.ts`.
* Edit that file and the whole website updates — navbar, footer, contact page, policies, WhatsApp messages and the JSON-LD structured data.

### 12. SEO & Structured Data
* Editable SEO page title, meta description, and location keywords.
* Open Graph and Twitter Card tags.
* Embedded `schema.org/Bakery` JSON-LD structured data dynamically synced with the active brand configuration.

---

## 📁 Project Structure

```text
bakery/
├── frontend/                 # React + Vite SPA (storefront + admin UI)
│   ├── src/
│   │   ├── admin/            # API client, auth, catalogue store, admin panels
│   │   ├── components/       # Storefront sections & shared UI
│   │   ├── pages/            # One component per route
│   │   ├── router/           # History-API router + route registry
│   │   ├── config/           # bakeryConfig.ts — brand, contact, SEO
│   │   └── data/             # Bundled seed catalogue (offline fallback)
│   ├── public/               # favicon + _redirects (Netlify SPA fallback)
│   ├── Dockerfile            # Node build → nginx runtime
│   ├── nginx.conf            # SPA fallback + /api reverse proxy
│   ├── package.json
│   └── vite.config.ts
├── backend/                  # FastAPI service
│   ├── app/                  # main, models, schemas, security, routers, seed
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml        # db + api + web
└── .env.example              # JWT secret + seeded admin credentials
```

---

## 🚀 Running the Project

All frontend commands run from the **`frontend/`** folder:

```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server (proxies /api to the FastAPI backend)
npm run dev

# Run production build & TypeScript check
npm run build

# Preview production build locally
npm run preview
```

---

## 🐳 Run with Docker

The repo ships a multi-stage `frontend/Dockerfile` (Node build → nginx runtime), a
`frontend/nginx.conf` tuned for this SPA, a `frontend/.dockerignore`, and a `docker-compose.yml`
at the root that wires up web + API + database.

```bash
# Build + start in the background → http://localhost:8080
docker compose up -d --build

# Follow logs / stop
docker compose logs -f
docker compose down
```

Without compose:

```bash
docker build -t nalamatis-bake-house:latest ./frontend
docker run -d --name nalamatis-bake-house -p 8080:80 --restart unless-stopped nalamatis-bake-house:latest
```

What you get:

* **Multi-stage build** — dependencies and `npm run build` run in `node:22-alpine`; only the
  compiled `dist` is copied into the final `nginx:alpine` image (no Node runtime in production).
* **SPA routing** — `try_files $uri $uri/ /index.html`, so deep links such as `/order-bag`,
  `/checkout` and `/terms` return `200` on a hard refresh (the same behaviour Netlify needs from
  `public/_redirects`).
* **Caching** — hashed files under `/assets/` are served `immutable` for a year; `index.html` is
  always revalidated.
* **Health check** — the container exposes `/healthz`, used by the image's `HEALTHCHECK`
  (visible as `(healthy)` in `docker ps`).

---

## 🧱 Architecture

| Layer | Tech | Location |
| --- | --- | --- |
| Storefront + admin UI | React 19, TypeScript, Tailwind v4, Vite | `frontend/src/` |
| API | FastAPI, SQLAlchemy 2, Pydantic v2, JWT | `backend/app/` |
| Database | PostgreSQL 16 | `db` service (volume `bakery-db-data`) |
| Web server | nginx — static build + `/api` reverse proxy | `frontend/Dockerfile`, `frontend/nginx.conf` |

The storefront renders from `GET /api/catalog` (falling back to the bundled
`frontend/src/data/productsData.ts` if the API is unreachable), so catalogue edits made in the admin
panel are visible to every visitor, not just the browser that made them.

---

## 🐘 Backend (FastAPI + PostgreSQL)

### Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check (used by Docker) |
| `GET` | `/api/catalog` | — | Products + categories for the storefront |
| `POST` | `/api/auth/login` | — | OAuth2 password form → JWT access token |
| `GET` | `/api/auth/me` | ✅ | Current admin account |
| `POST` | `/api/auth/change-password` | ✅ | Change password (requires the current one) |
| `POST` | `/api/products` | ✅ | Create product |
| `PUT` | `/api/products/{id}` | ✅ | Update product |
| `DELETE` | `/api/products/{id}` | ✅ | Delete product |
| `POST` | `/api/categories` | ✅ | Create category |
| `PATCH` | `/api/categories/{name}` | ✅ | Rename category (cascades to products in SQL) |
| `DELETE` | `/api/categories/{name}` | ✅ | Delete category (409 while products use it) |
| `POST` | `/api/catalog/reset` | ✅ | Re-seed from `backend/app/seed/catalog.json` |
| `POST` | `/api/catalog/import` | ✅ | Replace the whole catalogue |
| `GET` | `/api/geocode?q=…` | — | Address search (proxied Nominatim / OpenStreetMap) |
| `POST` | `/api/service-areas/check` | — | Is a lat/lng inside an active delivery zone? |
| `GET` | `/api/service-areas` | ✅ | List delivery areas (including paused ones) |
| `POST` | `/api/service-areas` | ✅ | Create delivery area |
| `PUT` | `/api/service-areas/{id}` | ✅ | Replace a delivery area |
| `PATCH` | `/api/service-areas/{id}` | ✅ | Partial update (used by the on/off toggle) |
| `DELETE` | `/api/service-areas/{id}` | ✅ | Delete delivery area |

Interactive OpenAPI docs: **http://localhost:8080/api/docs** (or `:8000/docs` when running the API alone).

### Delivery service areas (Nominatim / OpenStreetMap)

Delivery zones are circles: a centre point plus a radius in kilometres. On first boot the API seeds
**Kakinada** (16.9891, 82.2475, 15 km) so the site is usable immediately.

* Admins manage zones in **Admin → Delivery areas** — search a place by name (geocoded through
  Nominatim), drag the radius slider, pause a zone with one click.
* Checkout calls `POST /api/service-areas/check` with the customer's coordinates and shows a green or
  red result. When a check comes back negative the **Place Order** button is disabled and a WhatsApp
  link is offered, so an out-of-area order can still be discussed with the bakery.
* Geocoding is proxied through the API (`backend/app/geocoding.py`), which sends a descriptive
  `User-Agent`, caches results for 24 hours and throttles outgoing calls to ~1/second as required by
  the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/). No API key
  is needed, and the browser never talks to OpenStreetMap directly (so no CORS or rate-limit issues).
* Adding regions later is just another row: e.g. Rajahmundry at 17.0005, 81.8040 with a 10 km radius
  makes both cities serviceable at once.

### Configuration (`backend/app/config.py`, overridable by env)

| Variable | Default | Notes |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql+psycopg://bakery:bakery@db:5432/bakery` | SQLAlchemy DSN |
| `JWT_SECRET` | `dev-secret-change-me` | **Change in production** |
| `ACCESS_TOKEN_MINUTES` | `60` | Access-token lifetime |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | `admin` / `admin123` | Seeded on first boot only |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:8080` | Comma separated |

Copy `.env.example` to `.env` at the repo root before deploying and set a real `JWT_SECRET`.

### Run the full stack

```bash
cp .env.example .env        # edit JWT_SECRET + admin credentials
docker compose up -d --build
docker compose logs -f api
```

The API waits for Postgres, creates its tables and seeds the admin account plus the starter
catalogue on first boot.

### Run the API alone (hot reload)

```bash
cd backend
python -m venv .venv && .venv\Scripts\activate      # Windows
pip install -r requirements.txt
set DATABASE_URL=postgresql+psycopg://bakery:bakery@localhost:5432/bakery
uvicorn app.main:app --reload --port 8000
```

`npm run dev` (run inside `frontend/`) proxies `/api` to `http://localhost:8000` (see
`frontend/vite.config.ts`), so the SPA and the API work together on http://localhost:5173.

---

## 🔐 Admin Panel (`/admin`)

A private catalogue manager shipped with the site:

* **Login** — username + password verified by the API (Argon2 hash in PostgreSQL, JWT session in
  `sessionStorage` for 1 hour). The account is seeded from `ADMIN_USERNAME` / `ADMIN_PASSWORD` — change them in
  the **Security** tab immediately.
* **Products** — add, edit and delete items (name, category, price, unit, image URL, description,
  sizes, flavours, preparation time, best-seller / eggless / chef's-special flags).
* **Categories** — add, rename (renames cascade to its products) and delete (blocked while products
  still use it).
* **Delivery areas** — add, edit, pause or delete delivery zones and set the radius in km. A place
  search box (OpenStreetMap) fills the coordinates — no map knowledge needed.
* **Security** — change the password (requires the current one); a forgotten password is reset
  server-side via the `ADMIN_*` environment variables.
* **Export / Import / Reset** — download the catalogue as `catalog.json`, restore from a file, or
  return to the data shipped in `backend/app/seed/catalog.json`.
* **Confirmations** — destructive actions (delete product / category / delivery area, catalogue
  reset) use the in-app dialog from `frontend/src/components/dialogs/` instead of the browser's
  grey `window.confirm()` box. Use it anywhere else with:
  `const { confirm } = useDialog(); if (!(await confirm({ title: '…', tone: 'danger' }))) return;`

The public **Products** page and the checkout read the same API, so edits appear on the site
immediately.

> ⚠️ **Before going live:** set a strong `JWT_SECRET`, change the seeded admin password, put the
> database behind a backup strategy, and serve the stack over HTTPS (the JWT is sent as a bearer
> token). The `/admin` route is intentionally absent from the navbar — share the URL only with
> staff.

---

## 🖼 Brand logo

The official mark is kept as a master file at `frontend/src/assets/brand/logo-master-1254.png`
(1254 × 1254 transparent PNG, ~2 MB — deliberately **outside** `public/` so it is never shipped).

`frontend/scripts/generate-logos.mjs` (no dependencies) produces the web-ready files:

| File | Dimensions | Used for |
| --- | --- | --- |
| `logo-192.png` | 192² (~74 KB) | Navbar, footer, admin header & login (`<BrandLogo />`), `apple-touch-icon` |
| `logo-32.png` | 32² (~3 KB) | Browser favicon |
| `logo-512.png` / `logo.png` | 512² (~450 KB) | Social previews, print, anything large |

```bash
node frontend/scripts/generate-logos.mjs   # run from the repo root after replacing the master
```

`frontend/src/components/BrandLogo.tsx` renders the mark inside a cream circle, because the artwork
is dark-brown ink on transparency and would otherwise disappear on the dark chocolate theme. Swap
the artwork and re-run the script; every placement updates automatically.

---

## 🛠 Configuration File

All business details, placeholders, phone numbers, and WhatsApp numbers can be updated in a single file:
👉 `frontend/src/config/bakeryConfig.ts`
