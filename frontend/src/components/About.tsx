import React from 'react';
import { Sparkles, Utensils, CheckCircle2, HeartHandshake, ShieldCheck } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { Link } from '../router/Router';

export const About: React.FC = () => {
  const { config } = useBakery();

  const directWhatsAppUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I would like to learn more about your fresh ingredients and special orders!`
  );

  return (
    <section id="about" className="py-14 sm:py-20 bg-[#FFF8EF] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header Pill */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
            About Our Bakery
          </div>
          <h2 className="font-serif-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#3B2118] font-bold tracking-tight">
            Tradition, Craft & Wholesome Goodness
          </h2>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-[#3B2118]/80 leading-relaxed font-normal">
            Every morning before dawn breaks, our ovens glow warm with the finest flours, cultured butter, and pure chocolate.
          </p>
        </div>

        {/* Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* Left Column: Visual Story / Storefront Reference & Kitchen */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Primary Image: Storefront / Display Boutique */}
              <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-4/3 relative group">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=900&auto=format&fit=crop"
                  alt={`${config.brandName} Storefront & Bakery Boutique`}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B2118]/80 via-transparent to-transparent" />
                
                {/* Storefront Reference Tag */}
                <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 bg-white/95 backdrop-blur-md p-2.5 sm:p-3 rounded-xl border border-[#EADCCB] text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] sm:text-[10px] uppercase font-bold text-[#C89555] tracking-wider">
                        Storefront & Counter
                      </p>
                      <p className="text-xs font-bold text-[#3B2118]">
                        Warm Bakery Boutique
                      </p>
                    </div>
                    <span className="text-[9px] sm:text-[10px] bg-[#EADCCB]/60 text-[#3B2118] px-2 py-0.5 rounded font-mono">
                      Reference Placeholder
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-[#3B2118]/70 mt-1 leading-tight">
                    Visit us daily for hot croissants, sourdough loaves, and display cakes.
                  </p>
                </div>
              </div>

              {/* Inset Secondary Image: Master Chef at Work */}
              <div className="absolute -bottom-6 -right-3 sm:-bottom-8 sm:-right-8 w-36 sm:w-56 aspect-square rounded-2xl overflow-hidden shadow-2xl border-4 border-white hidden sm:block bg-white">
                <img
                  src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=600&auto=format&fit=crop"
                  alt="Pastry Chef Handcrafting Celebration Cake"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-[#3B2118]/90 text-white text-[10px] font-semibold text-center py-1 rounded">
                  Crafted by Hand
                </div>
              </div>

              {/* Artisanal Seal Badge */}
              <div className="absolute -top-3 left-2 sm:-top-5 sm:-left-4 bg-[#751F2B] text-white p-2.5 sm:p-3 rounded-2xl shadow-lg border-2 border-white flex items-center gap-2">
                <Utensils className="w-4 h-4 sm:w-5 sm:h-5 text-[#C89555]" />
                <div className="text-left">
                  <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#EADCCB]">Pure Recipes</p>
                  <p className="text-[11px] sm:text-xs font-bold">100% Real Butter</p>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Editorial Narrative & Pillars */}
          <div className="lg:col-span-6 flex flex-col text-left">
            <div className="inline-block text-[#C89555] text-xs font-bold uppercase tracking-widest mb-2">
              Our Philosophy & Commitment
            </div>
            
            <h3 className="font-serif-heading text-xl sm:text-2xl md:text-3xl font-bold text-[#3B2118] leading-snug mb-4 sm:mb-5">
              Rooted in Honest Baking, Elevated by Modern Artistry
            </h3>

            {/* Editable Story Description */}
            <div className="text-sm sm:text-base text-[#3B2118]/85 leading-relaxed space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              <p>
                {config.aboutStory}
              </p>
              <p className="text-xs sm:text-sm text-[#3B2118]/70 italic border-l-2 border-[#C89555] pl-3 py-1">
                "We don't cut corners with artificial pre-mixes or shelf-life boosters. We bake in small batches so every bite tastes just like homemade celebration cake."
              </p>
            </div>

            {/* 4 Brand Pillars Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#EADCCB]/70 shadow-2xs hover:border-[#C89555]/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#FFF8EF] text-[#751F2B] flex items-center justify-center mb-2">
                  <ShieldCheck className="w-4 h-4 text-[#751F2B]" />
                </div>
                <h4 className="font-bold text-sm text-[#3B2118] mb-1">Fresh Ingredients</h4>
                <p className="text-xs text-[#3B2118]/75 leading-relaxed">
                  Real dairy cream, unbleached flours, pure vanilla, and single-origin cocoa.
                </p>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#EADCCB]/70 shadow-2xs hover:border-[#C89555]/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#FFF8EF] text-[#C89555] flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C89555]" />
                </div>
                <h4 className="font-bold text-sm text-[#3B2118] mb-1">Quality & Taste</h4>
                <p className="text-xs text-[#3B2118]/75 leading-relaxed">
                  Slow leavening and precise oven profiles produce tender crumb and balanced sweetness.
                </p>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#EADCCB]/70 shadow-2xs hover:border-[#C89555]/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#FFF8EF] text-[#751F2B] flex items-center justify-center mb-2">
                  <HeartHandshake className="w-4 h-4 text-[#751F2B]" />
                </div>
                <h4 className="font-bold text-sm text-[#3B2118] mb-1">Customer Satisfaction</h4>
                <p className="text-xs text-[#3B2118]/75 leading-relaxed">
                  Personal consultation on cake sizes, custom flavors, dietary preferences, and timing.
                </p>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#EADCCB]/70 shadow-2xs hover:border-[#C89555]/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#FFF8EF] text-[#C89555] flex items-center justify-center mb-2">
                  <Sparkles className="w-4 h-4 text-[#C89555]" />
                </div>
                <h4 className="font-bold text-sm text-[#3B2118] mb-1">Custom Orders</h4>
                <p className="text-xs text-[#3B2118]/75 leading-relaxed">
                  Bespoke celebration tiers, themed figurines, and customized messages on cakes.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-5 py-3 rounded-full font-semibold text-xs sm:text-sm shadow-xs transition-colors min-h-[44px]"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Ask Baker on WhatsApp</span>
              </a>

              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-[#3B2118] hover:text-[#751F2B] px-4 py-3 rounded-full border border-[#EADCCB] hover:bg-[#EADCCB]/40 transition-colors min-h-[44px]"
              >
                View Full Catalogue →
              </Link>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
