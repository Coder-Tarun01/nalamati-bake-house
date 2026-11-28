import { useEffect } from 'react';
import { BakeryProvider, useBakery } from './context/BakeryContext';
import { RouterProvider, useRouter } from './router/Router';
import { getRouteMeta } from './router/routes';
import { startCatalogSync } from './admin/catalogStore';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DialogProvider } from './components/dialogs/DialogProvider';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { CustomCakeModal } from './components/CustomCakeModal';
import { GalleryLightbox } from './components/GalleryLightbox';
import { BackToTop } from './components/BackToTop';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';
import { GalleryPage } from './pages/GalleryPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import { ContactPage } from './pages/ContactPage';
import { OrderBagPage } from './pages/OrderBagPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TermsPage } from './pages/TermsPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

function renderRoute(path: string) {
  switch (path) {
    case '/':
      return <HomePage />;
    case '/about':
      return <AboutPage />;
    case '/products':
      return <ProductsPage />;
    case '/gallery':
      return <GalleryPage />;
    case '/testimonials':
      return <TestimonialsPage />;
    case '/contact':
      return <ContactPage />;
    case '/order-bag':
      return <OrderBagPage />;
    case '/checkout':
      return <CheckoutPage />;
    case '/terms':
      return <TermsPage />;
    default:
      return <NotFoundPage />;
  }
}

export function AppContent() {
  const { path } = useRouter();
  const { config } = useBakery();

  // Live catalogue: loads from the database and stays in sync via Server-Sent Events, so an
  // admin edit shows up on every open device without a refresh.
  useEffect(() => startCatalogSync(), []);

  // Every page starts at the top of the viewport — or at the requested in-page anchor.
  useEffect(() => {
    const anchor = window.location.hash.replace('#', '');
    if (anchor) {
      const element = document.getElementById(anchor);
      if (element) {
        element.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [path]);

  // Per-page SEO: document title, meta description and social tags.
  useEffect(() => {
    const routeMeta = getRouteMeta(path);
    const pageTitle = routeMeta
      ? `${routeMeta.title} | ${config.brandName}`
      : `Page Not Found | ${config.brandName}`;
    document.title = pageTitle;

    if (!routeMeta) return;

    const setMetaContent = (selector: string, content: string) => {
      const element = document.querySelector(selector);
      if (element) element.setAttribute('content', content);
    };

    setMetaContent('meta[name="description"]', routeMeta.description);
    setMetaContent('meta[property="og:title"]', pageTitle);
    setMetaContent('meta[property="og:description"]', routeMeta.description);
    setMetaContent('meta[name="twitter:title"]', pageTitle);
    setMetaContent('meta[name="twitter:description"]', routeMeta.description);
  }, [path, config.brandName]);

  // The admin panel is a standalone tool — it renders without the public header, footer
  // and ordering modals.
  if (path === '/admin') {
    return <AdminPage />;
  }

  return (
    <div className="min-h-screen bg-[#FFF8EF] text-[#3B2118] selection:bg-[#C89555]/30 selection:text-[#3B2118] flex flex-col font-sans">
      {/* Navigation */}
      <Navbar />

      {/* Main Content: one dedicated page per navbar section */}
      <main className="flex-1" key={path}>
        <div className="animate-page-in">{renderRoute(path)}</div>
      </main>

      {/* Footer */}
      <Footer />

      {/* Interactive Drawers, Modals & Floating Tools */}
      <WhatsAppOrderModal />
      <CustomCakeModal />
      <GalleryLightbox />
      <BackToTop />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <BakeryProvider>
      <DialogProvider>
        <RouterProvider>
          <AppContent />
        </RouterProvider>
      </DialogProvider>
    </BakeryProvider>
  );
}
