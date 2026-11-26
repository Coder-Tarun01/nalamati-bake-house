import React from 'react';
import { Sparkles, Utensils, Award, Palette, HeartHandshake, Gift } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

export const WhyChooseUs: React.FC = () => {
  const { config } = useBakery();

  const features = [
    {
      icon: Utensils,
      title: 'Freshly Prepared',
      description:
        'Every morning begins before dawn in our bakehouse. From lamination of croissants to sourdough hearth baking, everything is prepared fresh daily in small artisanal batches.',
      highlight: 'Daily Sunrise Baking',
    },
    {
      icon: Award,
      title: 'Quality Ingredients',
      description:
        'We believe superior taste starts with wholesome ingredients: 100% pure dairy butter, rich single-origin cocoa, fresh fruits, unbleached flours, and natural vanilla.',
      highlight: 'Pure Butter & Cocoa',
    },
    {
      icon: Sparkles,
      title: 'Delicious Taste',
      description:
        'Recipes honed through years of dedicated culinary practice. We carefully balance sweetness and texture so every bite delivers complex, satisfying flavor without cloying sweetness.',
      highlight: 'Balanced & Authentic',
    },
    {
      icon: Palette,
      title: 'Beautiful Designs',
      description:
        'Aesthetics matter just as much as flavor. Our cake decorators hand-pipe delicate botanicals, smooth velvet finishes, and modern rustic textures tailored to your style.',
      highlight: 'Handcrafted Artistry',
    },
    {
      icon: HeartHandshake,
      title: 'Customer Satisfaction',
      description:
        'We treat your celebration as if it were our own. From quick WhatsApp coordination to dietary accommodations (including eggless treats), we ensure a seamless ordering experience.',
      highlight: 'Attentive Care & Service',
    },
    {
      icon: Gift,
      title: 'Special Orders',
      description:
        'Whether you need a bespoke wedding centerpiece, custom birthday motif, or dessert platters for family gatherings, our team turns your celebration ideas into sweet reality.',
      highlight: 'Bespoke Celebrations',
    },
  ];

  return (
    <section id="why-us" className="py-20 bg-[#FFF8EF] border-t border-[#EADCCB]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
            The Artisanal Standard
          </div>
          <h2 className="font-serif-heading text-3xl sm:text-4xl md:text-5xl text-[#3B2118] font-bold tracking-tight">
            Why Choose {config.brandName}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#3B2118]/80 leading-relaxed font-normal">
            Baking is our passion, craft, and joy. Here is how we deliver an unforgettable bakery experience every single day.
          </p>
        </div>

        {/* 6 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-3xl p-8 border border-[#EADCCB] shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-left group hover:-translate-y-1 relative overflow-hidden"
              >
                {/* Subtle top corner accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#FFF8EF] rounded-bl-full -z-0 group-hover:scale-120 transition-transform duration-500" />
                
                <div className="relative z-10">
                  {/* Icon Container */}
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] group-hover:bg-[#3B2118] group-hover:text-[#C89555] transition-colors duration-300 mb-6 shadow-2xs">
                    <Icon className="w-6 h-6" />
                  </div>

                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C89555] block mb-1">
                    {feat.highlight}
                  </span>

                  <h3 className="font-serif-heading text-xl font-bold text-[#3B2118] mb-3 group-hover:text-[#751F2B] transition-colors">
                    {feat.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#3B2118]/75 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="relative z-10 pt-6 mt-6 border-t border-[#EADCCB]/40 flex items-center gap-1.5 text-[11px] font-bold text-[#751F2B]">
                  <span>Dedicated Craftsmanship</span>
                  <span className="text-[#C89555]">✦</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

