import React from 'react';
import { Phone, MapPin, Mail, ArrowUp, Truck } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { InstagramIcon } from './InstagramIcon';
import { FacebookIcon } from './FacebookIcon';
import { BrandLogo } from './BrandLogo';
import { CustomOrderButton } from './CustomOrderButton';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { Link } from '../router/Router';
import { ROUTES } from '../router/routes';

export const Footer: React.FC = () => {
  const { config } = useBakery();

  const menuHighlights = [
    'Cool Cakes',
    'Normal Cakes',
    'Vennilla · Strawberry · Butter Scotch',
    'Pine Apple · Black Currant',
    'Milk Almond · Black Forest',
    'Red Velvet · Chocolate',
    'Belgium Chocolate · Choco Almond',
    'Choco Chips · Chocolate Truffle',
    '2 kg – 8 kg+ custom cakes on request',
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

        {/* Delivery notice */}
        <div className="mb-8 flex items-start sm:items-center justify-center gap-2.5 rounded-2xl border border-[#C89555]/40 bg-[#C89555]/10 px-4 py-3">
          <Truck className="w-4 h-4 text-[#C89555] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#FFF8EF]/90 text-left sm:text-center">
            Delivery charges may vary depending on your location. Please contact us directly for delivery details and
            applicable charges.
          </p>
        </div>

        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#FFF8EF]/15">
          
          {/* Column 1: Brand & Tagline (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo alt={`${config.brandName} logo`} className="w-11 h-11" />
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
              {/* Arbitrary white for the Instagram disc on purpose: `bg-white` is remapped to a dark
                  chocolate surface in `html.theme-chocolate`, which would make the disc vanish
                  against the footer and read smaller than the green WhatsApp chip. */}
              {config.socialLinks.instagram && (
                <a
                  href={config.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#FFFFFF] shadow-xs hover:scale-105 transition-transform flex items-center justify-center shrink-0"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-5 h-5" />
                </a>
              )}

              {config.socialLinks.facebook && (
                <a
                  href={config.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#1877F2] text-white shadow-xs hover:scale-105 transition-transform flex items-center justify-center shrink-0"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="w-5 h-5" />
                </a>
              )}

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#25D366] text-white shadow-xs hover:scale-105 transition-transform flex items-center justify-center shrink-0"
                aria-label="Direct WhatsApp Chat"
              >
                <WhatsAppIcon className="w-5 h-5" />
              </a>
            </div>

            {/* Custom order CTA — opens the bespoke cake form */}
            <div className="pt-4">
              <CustomOrderButton label="Custom Order" fullWidth />
              <p className="mt-2 text-[10px] text-[#FFF8EF]/60 leading-relaxed">
                Custom cakes from 2 kg, themed designs and bespoke flavours — quoted personally on
                WhatsApp.
              </p>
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
                <a
                  href={config.googleMapsPlaceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C89555] transition-colors"
                >
                  {config.address}, {config.cityStateZip}
                </a>
              </div>

              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#C89555] shrink-0 mt-0.5" />
                <span>
                  <span className="font-semibold text-[#C89555]">Service Area:</span> Kakinada &amp;
                  Surrounding Areas
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C89555] shrink-0" />
                <a href={`tel:${config.phoneNumberRaw}`} className="hover:underline">
                  {config.phoneNumber}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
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
