import React from 'react';
import { Sparkles, Phone, MessageCircle, MapPin, Mail, ArrowUp, Truck } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { Link } from '../router/Router';
import { ROUTES } from '../router/routes';

export const Footer: React.FC = () => {
  const { config } = useBakery();

  const menuHighlights = [
    'Birthday Cakes',
    'Wedding Cakes',
    'Custom Celebration Cakes',
    'Butter Pastries & Croissants',
    'Gourmet Cupcakes',
    'NYC Style Chunky Cookies',
    'Traditional Biscuits',
    'French Macarons & Desserts',
    'Artisan Sourdough Breads',
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I am reaching out from your website footer!`
  );

  return (
    <footer className="bg-[#26140D] text-[#FFF8EF] pt-16 pb-12 border-t-2 border-[#C89555]/30 relative overflow-hidden">
      {/* Decorative ambient subtle circle */}
      <div className="absolute top-0 right-1/4 -z-0 w-80 h-80 bg-[#C89555]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-left">

        {/* Free delivery promotion */}
        <div className="mb-8 flex items-center justify-center gap-2.5 rounded-2xl border border-[#C89555]/40 bg-[#C89555]/10 px-4 py-3">
          <Truck className="w-4 h-4 text-[#C89555] shrink-0" aria-hidden="true" />
          <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#FFF8EF]/90 text-center">
            Orders above <span className="font-bold text-[#C89555]">₹1000</span> get{' '}
            <span className="font-bold text-[#C89555]">FREE DELIVERY</span>
          </p>
        </div>

        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#FFF8EF]/15">
          
          {/* Column 1: Brand & Tagline (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C89555] text-[#3B2118] flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5 text-[#26140D]" />
              </div>
              <span className="font-serif-heading text-2xl font-bold tracking-tight text-[#FFF8EF]">
                {config.brandName}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#FFF8EF]/80 leading-relaxed max-w-sm">
              "{config.brandTagline}"
            </p>

            <p className="text-xs text-[#FFF8EF]/65 leading-relaxed max-w-sm">
              Handcrafted celebration cakes, laminated pastries, crusty sourdough, and morning treats baked fresh daily with pure butter and real chocolate.
            </p>

            {/* Social Links */}
            <div className="pt-2 flex items-center gap-3">
              {config.socialLinks.instagram && (
              <a
                href={config.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C89555] text-[#FFF8EF] hover:text-[#26140D] flex items-center justify-center transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              )}

              {config.socialLinks.facebook && (
              <a
                href={config.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C89555] text-[#FFF8EF] hover:text-[#26140D] flex items-center justify-center transition-colors"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              )}

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xs hover:scale-105 transition-transform"
                aria-label="Direct WhatsApp Chat"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-serif-heading text-base font-bold text-[#C89555] tracking-wider uppercase">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#FFF8EF]/80">
              {ROUTES.filter((route) => route.inNav).map((route) => (
                <li key={route.path}>
                  <Link to={route.path} className="hover:text-[#C89555] transition-colors">
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Product Categories (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-serif-heading text-base font-bold text-[#C89555] tracking-wider uppercase">
              Bakehouse Menu
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 text-xs text-[#FFF8EF]/80">
              {menuHighlights.map((item) => (
                <li key={item}>
                  <Link to="/products" className="hover:text-[#C89555] transition-colors">
                    • {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Operating Hours (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-serif-heading text-base font-bold text-[#C89555] tracking-wider uppercase">
              Visit & Inquire
            </h4>

            <div className="space-y-2.5 text-xs text-[#FFF8EF]/80">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C89555] shrink-0 mt-0.5" />
                <span>{config.address}, {config.cityStateZip}</span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C89555] shrink-0" />
                <a href={`tel:${config.phoneNumberRaw}`} className="hover:underline">
                  {config.phoneNumber}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a href={directWhatsAppUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">
                  WhatsApp: {config.whatsappNumber}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C89555] shrink-0" />
                <a href={`mailto:${config.email}`} className="hover:underline">
                  {config.email}
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-[#FFF8EF]/10 text-[11px] text-[#FFF8EF]/70">
              <p className="font-semibold text-[#C89555]">Hours:</p>
              <p>{config.openingHours.weekdays}</p>
              <p>{config.openingHours.weekends}</p>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright, Freelancer edit toggle, Back to top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF8EF]/60">
          <div>
            © {new Date().getFullYear()} {config.brandName}. All rights reserved. Handcrafted with passion.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/terms" className="hover:text-[#C89555] transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link to="/terms#refund-policy" className="hover:text-[#C89555] transition-colors">
              Refund Policy
            </Link>

            <button
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-[#FFF8EF]/80 hover:text-white transition-colors"
              aria-label="Scroll back to top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
