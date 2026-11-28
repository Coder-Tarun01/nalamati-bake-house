import React from 'react';
import { ArrowRight, Sparkles, Clock, Heart, Award } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { Link } from '../router/Router';

export const Hero: React.FC = () => {
  const { config, setIsCustomCakeModalOpen, themeMode } = useBakery();
  const isChoc = themeMode === 'chocolate';

  const directWhatsAppUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I saw your website and would like to order fresh treats today!`
  );

  return (
    <section id="hero" className="relative overflow-hidden pt-4 pb-14 sm:pb-20 md:pt-8 md:pb-24">
      {/* Subtle warm bakery ambient gradients */}
      <div className="absolute top-0 right-0 -z-10 w-72 sm:w-[500px] h-72 sm:h-[500px] bg-[#C89555]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 w-64 sm:w-[400px] h-64 sm:h-[400px] bg-[#EADCCB]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Editorial Content */}
          <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
            
            {/* Artisanal Pill Badge */}
            <div className={`inline-flex items-center gap-2 border px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full shadow-xs mb-5 sm:mb-6 text-[11px] sm:text-xs md:text-sm font-medium ${
              isChoc ? 'bg-[#351C13] border-[#C89555]/40 text-[#FFF8EF]' : 'bg-[#FFF8EF] border-[#C89555]/40 text-[#3B2118]'
            }`}>
              <span className="w-2 h-2 rounded-full bg-[#C89555] animate-ping" />
              <span className={`font-semibold ${isChoc ? 'text-[#E5A866]' : 'text-[#751F2B]'}`}>Oven Fresh Daily</span>
              <span className={isChoc ? 'text-[#FFF8EF]/40' : 'text-[#3B2118]/40'}>•</span>
              <span className={isChoc ? 'text-[#FFF8EF]/80' : 'text-[#3B2118]/80'}>Artisanal Patisserie & Bakery</span>
            </div>

            {/* Main Headline */}
            <h1 className={`font-serif-heading text-3xl sm:text-4xl md:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.15] mb-5 sm:mb-6 ${
              isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'
            }`}>
              Freshly Baked <span className="italic font-normal text-[#C89555]">Happiness,</span>
              <br />
              Made With <span className={`underline underline-offset-8 ${isChoc ? 'decoration-[#C89555]/60' : 'decoration-[#751F2B]/40'}`}>Love.</span>
            </h1>

            {/* Supporting Text */}
            <p className={`text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mb-7 sm:mb-8 font-normal ${
              isChoc ? 'text-[#FFF8EF]/85' : 'text-[#3B2118]/85'
            }`}>
              {config.shortDescription}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto mb-8 sm:mb-10">
              {/* Explore Menu */}
              <Link
                to="/products"
                className={`inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 group text-center min-h-[48px] ${
                  isChoc ? 'bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] font-bold' : 'bg-[#3B2118] hover:bg-[#543125] text-white'
                }`}
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Order on WhatsApp */}
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-6 sm:px-7 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 group text-center min-h-[48px]"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>Order on WhatsApp</span>
              </a>

              {/* Custom Order Link */}
              <button
                onClick={() => setIsCustomCakeModalOpen(true)}
                className={`inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold py-2 px-3 underline underline-offset-4 ${
                  isChoc ? 'text-[#E5A866] hover:text-[#FFF8EF]' : 'text-[#751F2B] hover:text-[#3B2118]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
                <span>Custom Cake Inquiry</span>
              </button>
            </div>

            {/* Trust Highlights Strip */}
            <div className={`w-full pt-6 sm:pt-8 border-t grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 ${
              isChoc ? 'border-[#C89555]/25' : 'border-[#EADCCB]'
            }`}>
              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isChoc ? 'bg-[#C89555]/20 text-[#C89555]' : 'bg-[#EADCCB]/60 text-[#751F2B]'
                }`}>
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <h2 className={`text-xs font-bold ${isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'}`}>Baked at Dawn</h2>
                  <p className={`text-[10px] sm:text-[11px] ${isChoc ? 'text-[#FFF8EF]/75' : 'text-[#3B2118]/70'}`}>Fresh daily batches</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isChoc ? 'bg-[#C89555]/20 text-[#C89555]' : 'bg-[#EADCCB]/60 text-[#C89555]'
                }`}>
                  <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <h2 className={`text-xs font-bold ${isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'}`}>100% Real Cocoa</h2>
                  <p className={`text-[10px] sm:text-[11px] ${isChoc ? 'text-[#FFF8EF]/75' : 'text-[#3B2118]/70'}`}>Pure dairy butter</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isChoc ? 'bg-[#C89555]/20 text-[#C89555]' : 'bg-[#EADCCB]/60 text-[#751F2B]'
                }`}>
                  <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <h2 className={`text-xs font-bold ${isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'}`}>Eggless Options</h2>
                  <p className={`text-[10px] sm:text-[11px] ${isChoc ? 'text-[#FFF8EF]/75' : 'text-[#3B2118]/70'}`}>Vegetarian treats</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#25D366]/20 flex items-center justify-center text-[#1EBE5D] shrink-0">
                  <WhatsAppIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <h2 className={`text-xs font-bold ${isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'}`}>Fast WhatsApp</h2>
                  <p className={`text-[10px] sm:text-[11px] ${isChoc ? 'text-[#FFF8EF]/75' : 'text-[#3B2118]/70'}`}>Quick responses</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Layered Editorial Image Composition */}
          <div className="lg:col-span-5 relative flex justify-center w-full">
            
            {/* Main Hero Cake Image Container */}
            <div className={`relative w-full max-w-[320px] sm:max-w-[420px] lg:max-w-[460px] aspect-4/5 rounded-3xl overflow-hidden shadow-2xl border-4 group ${
              isChoc ? 'border-[#351C13] bg-[#351C13]' : 'border-white bg-white'
            }`}>
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1200&auto=format&fit=crop"
                alt="Belgian Chocolate Truffle Cake handcrafted at our bakery"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3B2118]/85 via-[#3B2118]/20 to-transparent" />

              {/* Bottom Caption on Main Hero Image */}
              <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 text-white text-left">
                <div className="inline-block bg-[#C89555] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 sm:py-1 rounded-md mb-1.5 shadow-xs">
                  Signature Creation
                </div>
                <h2 className="font-serif-heading text-lg sm:text-xl md:text-2xl font-bold leading-tight">
                  Grand Belgian Chocolate Ganache
                </h2>
                <p className="text-[11px] sm:text-xs text-[#FFF8EF]/80 mt-1">
                  Pure cocoa sponge • 24k gold leaf • Silky finish
                </p>
              </div>
            </div>

            {/* Floating Card 1: Fresh Croissant Morning Deck (Top Left) */}
            <div className={`absolute -top-3 -left-2 sm:-top-4 sm:-left-8 p-2.5 sm:p-3 rounded-2xl shadow-xl border max-w-[190px] sm:max-w-[210px] hidden md:flex items-center gap-2.5 sm:gap-3 animate-in fade-in duration-500 backdrop-blur-md ${
              isChoc ? 'bg-[#26140D]/95 border-[#C89555]/40 text-[#FFF8EF]' : 'bg-white/95 border-[#EADCCB] text-[#3B2118]'
            }`}>
              <img
                src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=200&auto=format&fit=crop"
                alt="Fresh French Butter Croissant"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover shrink-0"
              />
              <div className="text-left">
                <p className="text-[9px] sm:text-[10px] font-bold uppercase text-[#C89555] tracking-wide">Deck Oven Fresh</p>
                <p className={`text-[11px] sm:text-xs font-bold leading-tight ${isChoc ? 'text-[#FFF8EF]' : 'text-[#3B2118]'}`}>French Croissants</p>
                <p className={`text-[9px] sm:text-[10px] ${isChoc ? 'text-[#FFF8EF]/75' : 'text-[#3B2118]/70'}`}>Flaky 72-hour dough</p>
              </div>
            </div>

            {/* Floating Card 2: Celebration Order Pill (Bottom Right) */}
            <div className="absolute -bottom-4 -right-2 sm:-bottom-5 sm:-right-6 bg-[#3B2118] text-white p-3 sm:p-3.5 rounded-2xl shadow-2xl border border-[#C89555]/40 max-w-[200px] sm:max-w-[220px] text-left hidden md:block">
              <div className="flex items-center gap-1.5 text-[#C89555] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">Celebration Orders</span>
              </div>
              <p className="text-[11px] sm:text-xs font-semibold leading-snug">
                Custom Birthdays & Weddings
              </p>
              <div className="flex items-center gap-1 mt-1 text-[10px] sm:text-[11px] text-[#EADCCB]">
                <span className="text-[#C89555]">★★★★★</span>
                <span>(Handcrafted for every celebration)</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
