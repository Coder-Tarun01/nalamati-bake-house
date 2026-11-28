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

Two categories, seeded as the default catalogue and fully editable from the Admin Panel:

| Category | Cakes |
| --- | --- |
| **Cool Cakes** (13) | Vennilla, Strawberry, Butter Scotch, Pine Apple, Black Currant, Milk Almond, Black Forest, Red Velvet, Chocolate, Belgium Chocolate, Choco Almond, Choco Chips, Chocolate Truffle |
| **Normal Cakes** (2) | Normal Cake, Chocolate |

**Pricing rules**
* Every listed price is the **500g** price; **1kg is double** the 500g price (Vennilla: ₹300 → ₹600).
* **2kg and above** (2, 3, 4, 5 … 8kg+) or custom designs are **not priced on the site** — the
  “Request a quote” flow sends occasion, weight, flavour, design notes and the delivery address to
  WhatsApp (+91 95177 57777) so the shop confirms the final cake and delivery charges.
* **Eggless** is an add-on for non-chocolate cakes only: **+₹50** (500g) / **+₹100** (1kg).
  Chocolate, Belgium Chocolate, Choco Almond, Choco Chips and Chocolate Truffle have **no eggless
  option** — the storefront hides it and the API rejects it with a 400.

**Features:**
* Responsive category tabs with horizontal scrolling on mobile.
* Instant search query bar (filters by cake name, flavour, or description).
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

**Live updates:** `GET /api/catalog/stream` is a Server-Sent Events endpoint that pushes one frame
per topic — `catalogue`, `gallery`, `testimonials` — within about a second of any committed admin
edit. Every open tab holds a **single** EventSource and refetches only the topic it is showing, so
menu, gallery and testimonial changes appear on all devices (phones included) without a reload.
Focus/visibility changes revalidate too, and a 20 s poll is the safety net behind proxies that strip
event streams.

---

## 🐘 Backend (FastAPI + PostgreSQL)

### Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check (used by Docker) |
| `GET` | `/api/catalog` | — | Products + categories for the storefront |
| `GET` | `/api/catalog/stream` | — | SSE: pushes `catalogue` / `gallery` / `testimonials` frames on every admin edit |
| `GET` | `/api/catalog/version` | — | Cheap polling fallback for the catalogue counter |
| `POST` | `/api/auth/login` | — | OAuth2 password form → JWT access token |
| `GET` | `/api/auth/me` | ✅ | Current admin account |
| `POST` | `/api/auth/change-password` | ✅ | Change password (requires the current one) |
| `POST` | `/api/products` | ✅ | Create product |
| `PUT` | `/api/products/{id}` | ✅ | Update product |
| `DELETE` | `/api/products/{id}` | ✅ | Delete product |
| `DELETE` | `/api/products` | ✅ | Delete **all** products (categories kept) |
| `POST` | `/api/categories` | ✅ | Create category |
| `PATCH` | `/api/categories/{name}` | ✅ | Rename category (cascades to products in SQL) |
| `DELETE` | `/api/categories/{name}` | ✅ | Delete category (409 while products use it) |
| `POST` | `/api/catalog/reset` | ✅ | Re-seed from `backend/app/seed/catalog.json` |
| `POST` | `/api/catalog/import` | ✅ | Replace the whole catalogue |
| `POST` | `/api/uploads/product-image` | ✅ | Upload a product photo (multipart `file`) → `{ url, size }` |
| `POST` | `/api/uploads/gallery-image` | ✅ | Upload a gallery photo into `media/gallery` → `{ url, size }` |
| `GET` | `/api/gallery` | — | Published gallery photos (empty until the owner adds real ones) |
| `POST` | `/api/gallery` | ✅ | Add a gallery photo (title, category, image, tags, description) |
| `PUT` | `/api/gallery/{id}` | ✅ | Edit a gallery photo (replacing the image deletes the old file) |
| `DELETE` | `/api/gallery/{id}` | ✅ | Remove a gallery photo and its uploaded file |
| `GET` | `/api/testimonials` | — | Published customer reviews (empty until the owner adds real ones) |
| `POST` | `/api/testimonials` | ✅ | Publish a review (name, rating 1–5, review text, occasion, date) |
| `PUT` | `/api/testimonials/{id}` | ✅ | Edit a review |
| `DELETE` | `/api/testimonials/{id}` | ✅ | Remove a review |
| `POST` | `/api/service-areas/validate` | — | **Strict order gate** (`{ serviceAreaId }`) → 404 unknown / 409 inactive, both “Service not available at this area” |
| `GET` | `/api/service-areas` | — | **Active** service areas (feeds the checkout searchable dropdown) |
| `GET` | `/api/service-areas/all` | ✅ | Every service area, inactive ones included (admin panel) |
| `POST` | `/api/service-areas` | ✅ | Add a service area (locality + 6-digit pincode) |
| `PATCH` | `/api/service-areas/{id}` | ✅ | Edit the locality/pincode or toggle `is_active` |
| `DELETE` | `/api/service-areas/{id}` | ✅ | Remove a service area |

Interactive OpenAPI docs: **http://localhost:8080/api/docs** (or `:8000/docs` when running the API alone).

### Product images (local files, no external hosting)

Product photos are uploaded from **Admin → Products → Add/Edit product** and stored as ordinary
files — the media folder is part of the repo, not the database:

```
backend/media/products/<random>.png   # written by the API
        └── served at /media/products/<random>.png
backend/media/gallery/<random>.png    # gallery photos from Admin → Gallery
        └── served at /media/gallery/<random>.png
```

* Uploads go through `POST /api/uploads/product-image` (admin token required). Only **PNG, JPEG and
  WebP** are accepted up to **5 MB**; the file's magic bytes are checked, not just its declared type.
* Files are served by FastAPI at `/media/…`; nginx proxies `/media/` to the API with a 30-day cache
  (Vite proxies it in dev). Filenames are random UUIDs, so a URL's bytes never change.
* In Docker the folder is bind-mounted (`./backend/media:/app/media`), so uploads land in the repo,
  survive `docker compose up --build`, and can be committed with the code. `MEDIA_ROOT`,
  `MEDIA_URL_PATH` and `MAX_UPLOAD_MB` can be overridden in `.env`.
* Deleting a product (or replacing its photo) removes the orphaned file. Catalogue *reset*/*import*
  deliberately leave files alone, because an exported catalogue can be re-imported verbatim.

### Service areas (searchable dropdown at checkout)

Delivery is **pincode-based, not geocoded**. The API owns a `service_areas` table
(`id`, `locality` **unique**, `pincode`, `is_active`) and checkout accepts an order only for one of
its **active** rows. There is no map service in the stack — `docker compose` runs exactly three
services: `db`, `api`, `web`.

* **Seeding is automatic and idempotent.** On boot the API inserts the 61 verified Kakinada
  localities — 533001 (Auto Nagar, Ayodhya Nagar, G O Colony, Kakinada Industrial Area, Kakinada
  Port, Pallamraju Nagar, Perrajupeta, Ramakrishna Rao Peta, Revenue Colony, Sanjay Nagar PHC,
  Shanti Nagar, Surya Rao Peta, Suryanarayana Puram), 533002 (Jagannaickpur, Yetimoga), 533003
  (18 colonies incl. JNTU, SBI Officers Colony, Sasikanth Nagar), 533004 (Gandhi Nagar, Pratap
  Nagar, Rama Rao Peta), 533005 (Sarpavaram, Ramanayyapeta, Vakalapudi, Nemam, Panasapadu, Panduru,
  Thammavaram, Rayudupalem …), 533006 (Indra Palem, Karakuduru, Repuru), 533016 (Turangi, Kovvuru,
  Penuguduru, Nadakuduru, Aratlakatta, Drivers Colony), 533461 (Obja Township - Chollangi) and
  533462 (Karapa, Sahapuram). Re-runs match on `locality` (case-insensitive), so restarts never
  duplicate rows and locally edited/paused rows are preserved.
* **Admin → Service Areas** lists every locality, adds a new one, edits its name/pincode, toggles
  it **active/inactive**, or removes it. Duplicate localities answer `409`, a pincode that isn't
  six digits answers `422`.
* **Checkout** has no free-text city/state/pincode inputs. Instead there is one **mandatory,
  searchable dropdown** (`ServiceAreaPicker`) fed by `GET /api/service-areas`: type to filter by
  locality or pincode, `↑`/`↓` to move, `Enter` to pick, `Esc` to close; options render as
  **“Locality - Pincode”**. A separate free-text field collects the **door number / street /
  landmark**. The WhatsApp order carries the address line followed by `Locality - Pincode`.
* **Strict backend validation:** the Place Order button is disabled while no area is active, and on
  submit the page calls `POST /api/service-areas/validate` with the selected row id. An unknown id
  is rejected with **404** and a row whose `is_active` is false with **409** — both with the message
  **“Service not available at this area”** — so no order is ever opened for an unlisted or inactive
  locality, even if it was switched off while the page was open.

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
* **Products** — add, edit and delete cakes (name, category, 500g price, 1kg price, photo upload,
  description, flavours, preparation time, best-seller / chef's-special flags, eggless option).
* **Categories** — add, rename (renames cascade to its cakes) and delete (blocked while cakes still
  use it). The shop ships with **Cool Cakes** and **Normal Cakes**.
* **Service Areas** — view, add, edit (locality + pincode) and toggle active/inactive, or remove a
  locality. Only active rows appear in the checkout dropdown; the API rejects orders for anything
  else. The list ships with the 61 Kakinada localities.
* **Gallery** — upload real photos (PNG/JPEG/WebP up to 5 MB) with a title, category, tags and
  description. The public gallery shows exactly this list (with category filters, lightbox and a
  WhatsApp “ask for photos” empty state while no photo is published).
* **Testimonials** — publish genuine customer reviews (name, locality, occasion, rating 1–5, date,
  verified tick). The average rating and review count shown on the site are calculated from these
  rows; nothing is hard-coded.
* **Security** — change the password (requires the current one); a forgotten password is reset
  server-side via the `ADMIN_*` environment variables.
* **Export / Import / Reset** — download the catalogue as `catalog.json`, restore from a file, or
  return to the data shipped in `backend/app/seed/catalog.json`. The **Categories**, **Service
  Areas**, **Gallery** and **Testimonials** tabs each have their own **Export / Import** too
  (`categories.json`, `service-areas.json`, `gallery.json`, `testimonials.json`). Those imports are
  additive: new rows are created, existing ones are kept, and invalid rows are reported in the toast.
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
(1254 × 1254 PNG, ~1.2 MB — deliberately **outside** `public/` so it is never shipped).

`frontend/scripts/generate-logos.mjs` (no dependencies) trims the artwork to the emblem, applies a
circular alpha mask and produces the web-ready files:

| File | Dimensions | Used for |
| --- | --- | --- |
| `logo-192.png` | 192² (~58 KB) | Navbar, footer, admin header & login (`<BrandLogo />`), `apple-touch-icon` |
| `logo-32.png` | 32² (~3 KB) | Browser favicon |
| `logo-512.png` / `logo.png` | 512² (~350 KB) | Social previews, print, anything large |

```bash
node frontend/scripts/generate-logos.mjs   # run from the repo root after replacing the master
```

`frontend/src/components/BrandLogo.tsx` renders the PNG as-is: the mark is a gold emblem on a black
disc with transparent corners, so it needs no plate, ring or clipping and stays legible on both the
cream pages and the chocolate theme. Swap the artwork and re-run the script; every placement updates
automatically.

---

## 🛠 Configuration File

All business details, placeholders, phone numbers, and WhatsApp numbers can be updated in a single file:
👉 `frontend/src/config/bakeryConfig.ts`
