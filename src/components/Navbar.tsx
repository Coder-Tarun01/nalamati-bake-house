import React, { useState, useEffect } from 'react';
import { Phone, ShoppingBag, Menu, X, Sparkles, MessageCircle, Moon, Sun } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { Link, useRouter } from '../router/Router';
import { ROUTES } from '../router/routes';
import { TopBar } from './TopBar';

export const Navbar: React.FC = () => {
  const { config, cart, setIsCustomCakeModalOpen, themeMode, toggleThemeMode } = useBakery();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { path } = useRouter();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  // Close the mobile drawer whenever the visitor lands on another page.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Page destinations are declared once in `src/router/routes.ts`.
  const navLinks = ROUTES.filter((route) => route.inNav);

  const directWhatsAppUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I would like to inquire about placing an order today!`
  );

  const isChoc = themeMode === 'chocolate';

  return (
    <>
      {/* No `backdrop-blur` on this header on purpose: `backdrop-filter` creates a
          containing block for fixed children, which would break the mobile menu overlay. */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? isChoc
              ? 'bg-[#26140D]/97 shadow-md border-b border-[#C89555]/30'
              : 'bg-[#FFF8EF]/97 shadow-sm border-b border-[#EADCCB]/80'
            : isChoc
              ? 'bg-[#26140D]/95 border-b border-[#C89555]/20'
              : 'bg-[#FFF8EF]/95 border-b border-[#EADCCB]/40'
        }`}
      >
        {/* Promotional strip pinned above the navigation */}
        <TopBar />

        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full ${
            isScrolled ? 'py-2.5 sm:py-3' : 'py-3 sm:py-4 md:py-5'
          }`}
        >
          <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
            
            {/* Brand Logo & Title */}
            <Link
              to="/"
              className="flex items-center gap-2 sm:gap-3 group text-left min-w-0 flex-1 lg:flex-none"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full bg-[#3B2118] text-[#C89555] flex items-center justify-center shadow-md border border-[#C89555]/30 group-hover:scale-105 transition-transform duration-300 shrink-0">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#C89555]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className={`font-serif-heading text-base sm:text-xl md:text-2xl font-bold tracking-tight leading-tight truncate sm:whitespace-nowrap transition-colors ${
                  isChoc ? 'text-[#FFF8EF] group-hover:text-[#C89555]' : 'text-[#3B2118] group-hover:text-[#751F2B]'
                }`}>
                  {config.brandName}
                </span>
                <span className="hidden sm:block text-[10px] uppercase tracking-widest text-[#C89555] font-semibold truncate sm:whitespace-nowrap">
                  Artisanal Bakery & Patisserie
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 2xl:gap-3">
              {navLinks.map((link) => {
                const isActive = path === link.path;
                return (
                  <Link
                    key={link.label}
                    to={link.path}
                    className={`whitespace-nowrap px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold tracking-wide transition-all duration-200 relative ${
                      isActive
                        ? isChoc
                          ? 'text-[#26140D] font-bold bg-[#C89555] shadow-xs'
                          : 'text-[#751F2B] font-bold bg-[#EADCCB] shadow-2xs'
                        : isChoc
                          ? 'text-[#FFF8EF] hover:text-[#C89555] hover:bg-white/10'
                          : 'text-[#3B2118] hover:text-[#751F2B] hover:bg-[#EADCCB]/50'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#C89555]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons & Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 shrink-0">
              {/* Phone Symbol Quick Call Icon */}
              <a
                href={`tel:${config.phoneNumberRaw}`}
                className={`w-9 h-9 rounded-full border transition-all shrink-0 flex items-center justify-center ${
                  isChoc
                    ? 'text-[#C89555] bg-[#351C13] border-[#C89555]/40 hover:bg-[#C89555]/20'
                    : 'text-[#C89555] bg-[#FFF8EF] border-[#EADCCB] hover:bg-[#EADCCB]/50'
                }`}
                title={`Call Bakery: ${config.phoneNumber}`}
                aria-label={`Call Bakery: ${config.phoneNumber}`}
              >
                <Phone className="w-4 h-4 text-[#C89555]" />
              </a>

              {/* WhatsApp Symbol Quick Chat Icon */}
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white hover:scale-105 transition-all shadow-xs flex items-center justify-center shrink-0"
                title={`Chat on WhatsApp (${config.whatsappNumber})`}
                aria-label="Direct WhatsApp Chat"
              >
                <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>

              {/* Theme Toggle Button (Dark Chocolate vs Warm Cream) — duplicated in the mobile menu */}
              <button
                onClick={toggleThemeMode}
                className={`hidden sm:flex w-9 h-9 rounded-full border transition-all shrink-0 items-center justify-center ${
                  isChoc
                    ? 'bg-[#351C13] border-[#C89555]/40 text-[#C89555] hover:bg-[#C89555]/20'
                    : 'bg-[#FFF8EF] hover:bg-[#EADCCB]/40 border-[#EADCCB] text-[#3B2118]'
                }`}
                title={themeMode === 'chocolate' ? 'Switch to Warm Cream Theme' : 'Switch to Dark Chocolate Theme'}
                aria-label="Toggle visual theme"
              >
                {themeMode === 'chocolate' ? (
                  <Sun className="w-4 h-4 text-[#C89555]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#3B2118]" />
                )}
              </button>

              {/* Cart / Bag Icon (Visible on all devices) -> dedicated Order Bag page */}
              <Link
                to="/order-bag"
                className={`relative w-9 h-9 rounded-full border transition-colors shrink-0 flex items-center justify-center ${
                  isChoc
                    ? 'bg-[#351C13] border-[#C89555]/40 text-[#FFF8EF] hover:bg-[#C89555]/20'
                    : 'bg-[#FFF8EF] hover:bg-[#EADCCB]/40 border-[#EADCCB] text-[#3B2118]'
                }`}
                aria-label={`View Order Bag${totalCartCount > 0 ? ` (${totalCartCount} items)` : ''}`}
              >
                <ShoppingBag className={`w-4 h-4 ${isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'}`} />
                {totalCartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#751F2B] text-white text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse">
                    {totalCartCount}
                  </span>
                )}
              </Link>

              {/* Primary Order Now button (hidden on the smallest screens — the mobile menu covers ordering) */}
              <Link
                to="/products"
                className={`hidden sm:inline-flex items-center justify-center text-xs sm:text-sm font-bold px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all duration-200 whitespace-nowrap shrink-0 ${
                  isChoc
                    ? 'bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D]'
                    : 'bg-[#3B2118] hover:bg-[#751F2B] text-white'
                }`}
              >
                Order Now
              </Link>

              {/* Mobile menu toggle button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`lg:hidden p-2 rounded-full transition-colors shrink-0 ${
                  isChoc ? 'text-[#FFF8EF] hover:bg-white/10' : 'text-[#3B2118] hover:bg-[#EADCCB]/40'
                }`}
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Full-Screen Dropdown Menu Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-x-0 top-[96px] sm:top-[108px] md:top-[116px] bottom-0 bg-black/60 backdrop-blur-xs z-50 lg:hidden overflow-y-auto">
            <div className={`border-b px-5 pt-4 pb-8 shadow-2xl max-h-[85vh] overflow-y-auto animate-in slide-in-from-top-2 duration-200 ${
              isChoc ? 'bg-[#26140D] border-[#C89555]/30' : 'bg-[#FFF8EF] border-[#EADCCB]'
            }`}>
              <div className="flex flex-col space-y-1.5 mb-5">
                {navLinks.map((link) => {
                  const isActive = path === link.path;
                  return (
                    <Link
                      key={link.label}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center justify-between ${
                        isActive
                          ? isChoc ? 'bg-[#C89555] text-[#26140D] font-bold' : 'bg-[#3B2118] text-[#FFF8EF]'
                          : isChoc ? 'text-[#FFF8EF] hover:bg-white/10' : 'text-[#3B2118] hover:bg-[#EADCCB]/40'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && <span className="w-2 h-2 rounded-full bg-[#C89555]" />}
                    </Link>
                  );
                })}
              </div>

              <div className={`pt-4 border-t flex flex-col gap-3 ${isChoc ? 'border-[#C89555]/20' : 'border-[#EADCCB]/60'}`}>
                <Link
                  to="/order-bag"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border transition-colors ${
                    isChoc
                      ? 'bg-[#351C13] border-[#C89555]/30 text-[#FFF8EF]'
                      : 'bg-[#FFF8EF] border-[#EADCCB] text-[#3B2118]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-[#C89555]" />
                  <span>View Order Bag{totalCartCount > 0 ? ` (${totalCartCount})` : ''}</span>
                </Link>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsCustomCakeModalOpen(true);
                  }}
                  className="w-full bg-[#C89555] hover:bg-[#A87637] text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-xs active:scale-98"
                >
                  <Sparkles className="w-4 h-4" />
                  Custom Cake Inquiry
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${config.phoneNumberRaw}`}
                    className={`w-full py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 text-center active:scale-98 ${
                      isChoc ? 'bg-[#351C13] border border-[#C89555]/30 text-[#FFF8EF]' : 'bg-[#EADCCB]/60 hover:bg-[#EADCCB] text-[#3B2118]'
                    }`}
                  >
                    <Phone className="w-4 h-4 text-[#C89555]" />
                    Call Us
                  </a>
                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-98"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>

                {/* Mobile Theme Toggle Button */}
                <button
                  onClick={toggleThemeMode}
                  className={`w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 border ${
                    isChoc ? 'bg-[#351C13] border-[#C89555]/30 text-[#FFF8EF]' : 'bg-[#FFF8EF] border-[#EADCCB] text-[#3B2118]'
                  }`}
                >
                  {themeMode === 'chocolate' ? (
                    <>
                      <Sun className="w-4 h-4 text-[#C89555]" />
                      <span>Switch to Warm Cream Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-[#3B2118]" />
                      <span>Switch to Dark Chocolate Theme</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Spacer for the fixed promo bar + header */}
      <div className="h-[100px] sm:h-[116px] md:h-[132px]" />
    </>
  );
};
