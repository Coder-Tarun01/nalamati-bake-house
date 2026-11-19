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
in-house History API router (`src/router/`) instead of an extra dependency.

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

* `src/router/routes.ts` is the single source of truth for every page: path, navbar label,
  document title, meta description and whether it appears in the navbar. Navbar, footer,
  breadcrumbs and the 404 page all read from it, so adding a page means editing one array.
* `src/router/Router.tsx` exposes `RouterProvider`, `useRouter()` and `<Link to="...">`.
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

This repo ships `public/_redirects`, which Vite copies to `dist/_redirects` so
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
* Promotional top bar above the navigation: *"Orders above ₹1000 get FREE DELIVERY"* (repeated in the footer).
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
* Brand name, tagline, phone/WhatsApp numbers, address, email, currency symbol, opening hours, socials and SEO metadata all live in `src/config/bakeryConfig.ts`.
* Edit that file and the whole website updates — navbar, footer, contact page, policies, WhatsApp messages and the JSON-LD structured data.

### 12. SEO & Structured Data
* Editable SEO page title, meta description, and location keywords.
* Open Graph and Twitter Card tags.
* Embedded `schema.org/Bakery` JSON-LD structured data dynamically synced with the active brand configuration.

---

## 🚀 Running the Project

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Run production build & TypeScript check
npm run build

# Preview production build locally
npm run preview
```

---

## 🛠 Configuration File

All business details, placeholders, phone numbers, and WhatsApp numbers can be updated in a single file:
👉 `src/config/bakeryConfig.ts`
