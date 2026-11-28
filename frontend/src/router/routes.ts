/**
 * CENTRAL ROUTE REGISTRY
 *
 * Every top-level navbar destination is declared here once and reused by the
 * navbar, footer, breadcrumbs and the router. Add a route here + a matching
 * case in `App.tsx` to create a new page.
 */
export interface RouteMeta {
  path: string;
  label: string;
  /** Used as `<title>` prefix: `${title} | ${brandName}` */
  title: string;
  /** Used for the meta description of the page. */
  description: string;
  /** Whether the route is shown in the main navbar. */
  inNav: boolean;
}

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    label: 'Home',
    title: 'Freshly Baked Happiness, Made With Love',
    description:
      'Artisanal cakes, pastries and freshly baked treats crafted daily in small batches, delivered exclusively in Kakinada and surrounding areas. Browse the menu, customise your celebration cake and order directly on WhatsApp.',
    inNav: true,
  },
  {
    path: '/about',
    label: 'About',
    title: 'About Our Bakery',
    description:
      'Discover the story behind our artisanal bakehouse: pure dairy butter, single-origin cocoa, slow fermentation and handcrafted celebration cakes made fresh every morning.',
    inNav: true,
  },
  {
    path: '/products',
    label: 'Our Products',
    title: 'Cakes & Custom Celebration Orders',
    description:
      'Explore our cake menu: Cool Cakes and Normal Cakes in 500g and 1kg — plus custom 2kg to 8kg+ celebration cakes quoted on WhatsApp. Delivered exclusively in Kakinada and surrounding areas.',
    inNav: true,
  },
  {
    path: '/gallery',
    label: 'Gallery',
    title: 'Bakery Photo Gallery',
    description:
      'Browse our photo gallery of celebration cakes, chocolate creations, fresh pastries, artisan breads and the bakery boutique itself.',
    inNav: true,
  },
  {
    path: '/testimonials',
    label: 'Testimonials',
    title: 'Customer Testimonials',
    description:
      'Read what celebrants and regular customers say about our cakes, pastries and WhatsApp ordering experience.',
    inNav: true,
  },
  {
    path: '/contact',
    label: 'Contact',
    title: 'Contact & Bakery Location',
    description:
      'Call, WhatsApp, email or visit the bakery. Find our address, opening hours, directions and send a celebration inquiry directly from the website. Delivery is available exclusively in Kakinada and surrounding areas.',
    inNav: true,
  },
  {
    path: '/order-bag',
    label: 'Order Bag',
    title: 'Your Order Bag',
    description:
      'Review the cakes, pastries and bakes in your order bag, adjust quantities and send your complete order to the bakery on WhatsApp.',
    inNav: false,
  },
  {
    path: '/checkout',
    label: 'Checkout',
    title: 'Checkout',
    description:
      'Enter your name, address, pincode and mobile number to place your bakery order. Every order is confirmed personally on WhatsApp.',
    inNav: false,
  },
  {
    path: '/terms',
    label: 'Terms & Conditions',
    title: 'Terms & Conditions',
    description:
      'Purchasing and pricing, settlements, shipping and delivery, service area coverage, returns and cancellations, refund policy, platform guidelines and liability terms.',
    inNav: false,
  },
  {
    path: '/admin',
    label: 'Admin',
    title: 'Admin Panel',
    description: 'Private product and category management for the bakery team.',
    inNav: false,
  },
];

/**
 * The website used to be a single scrolling page with hash anchors.
 * Old bookmarks such as `/#products` are transparently redirected to `/products`.
 */
export const LEGACY_HASH_ROUTES: Record<string, string> = {
  '#hero': '/',
  '#why-us': '/',
  '#about': '/about',
  '#products': '/products',
  '#special-cakes': '/products',
  '#gallery': '/gallery',
  '#testimonials': '/testimonials',
  '#contact': '/contact',
};

/**
 * Paths that no longer exist but must keep working for old links.
 * The refund policy now lives inside the terms page, reachable via its anchor.
 */
export const ROUTE_REDIRECTS: Record<string, string> = {
  '/refund-policy': '/terms#refund-policy',
};

/**
 * Normalises a pathname: strips query strings/hashes, forces a leading slash
 * and removes trailing slashes (except for the root path).
 */
export function normalizePath(rawPath: string): string {
  const withoutQuery = (rawPath || '/').split('?')[0].split('#')[0];
  const padded = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  const trimmed = padded.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function getRouteMeta(path: string): RouteMeta | undefined {
  return ROUTES.find((route) => route.path === path);
}
