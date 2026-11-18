import React, { useState } from 'react';
import { Sparkles, Star, Quote, CheckCircle, ChevronDown } from 'lucide-react';
import { testimonialsData } from '../data/testimonialsData';
import { useBakery } from '../context/BakeryContext';

export const Testimonials: React.FC = () => {
  const { config } = useBakery();
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleTestimonials = isExpanded || testimonialsData.length <= 6
    ? testimonialsData
    : testimonialsData.slice(0, 6);

  return (
    <section id="testimonials" className="py-20 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
            Kind Words
          </div>
          <h2 className="font-serif-heading text-3xl sm:text-4xl md:text-5xl text-[#3B2118] font-bold tracking-tight">
            Loved By Celebrants & Food Lovers
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#3B2118]/80 leading-relaxed font-normal">
            Every celebration cake and morning pastry is baked to bring genuine smiles. Here is what customers share about {config.brandName}.
          </p>

          {/* Transparent Placeholder Notice as required by prompt */}
          <div className="mt-3 inline-block bg-[#EADCCB]/40 text-[#751F2B] text-[11px] font-medium px-3 py-1 rounded-full border border-[#EADCCB]">
            *Sample customer testimonials — placeholders ready to be updated with actual customer reviews.
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleTestimonials.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EADCCB] shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between text-left group hover:-translate-y-1 relative"
            >
              <div>
                {/* Quote Icon & Stars */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex text-[#C89555]">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#EADCCB]" />
                </div>

                {/* Review Quote */}
                <p className="text-xs sm:text-sm text-[#3B2118]/85 leading-relaxed italic mb-6">
                  "{item.review}"
                </p>
              </div>

              {/* Author & Occasion */}
              <div className="pt-4 border-t border-[#EADCCB]/60 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#3B2118] flex items-center gap-1.5">
                    {item.customerName}
                    {item.isVerified && (
                      <span title="Verified Customer Review" className="inline-flex items-center">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 inline" />
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-[#C89555] font-medium">{item.occasion}</p>
                </div>

                <span className="text-[10px] text-[#3B2118]/50">
                  {item.location}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* View More Button if more than 6 cards */}
        {testimonialsData.length > 6 && (
          <div className="mt-10 sm:mt-12 text-center flex flex-col items-center justify-center">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center gap-2 bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] font-bold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 group cursor-pointer"
            >
              <span>
                {isExpanded
                  ? 'Show Less Reviews'
                  : `View More Customer Reviews (${testimonialsData.length - 6} more)`}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${
                  isExpanded ? 'rotate-180' : 'group-hover:translate-y-0.5'
                }`}
              />
            </button>
            <p className="text-xs text-[#3B2118]/60 mt-2.5 font-medium">
              Showing {visibleTestimonials.length} of {testimonialsData.length} celebrant stories
            </p>
          </div>
        )}

        {/* Summary Rating Banner */}
        <div className="mt-10 sm:mt-12 bg-white max-w-xl mx-auto rounded-2xl p-4 sm:p-5 border border-[#EADCCB] shadow-xs grid grid-cols-3 gap-2 sm:gap-4 text-center divide-x divide-[#EADCCB]/80">
          <div className="px-1 sm:px-2">
            <p className="text-lg sm:text-2xl font-bold text-[#3B2118]">4.9 / 5.0</p>
            <p className="text-[10px] sm:text-[11px] text-[#3B2118]/60 mt-0.5">Average Rating</p>
          </div>
          <div className="px-1 sm:px-2">
            <p className="text-lg sm:text-2xl font-bold text-[#751F2B]">1,500+</p>
            <p className="text-[10px] sm:text-[11px] text-[#3B2118]/60 mt-0.5">Celebrations</p>
          </div>
          <div className="px-1 sm:px-2">
            <p className="text-lg sm:text-2xl font-bold text-[#C89555]">100%</p>
            <p className="text-[10px] sm:text-[11px] text-[#3B2118]/60 mt-0.5">Real Butter</p>
          </div>
        </div>

      </div>
    </section>
  );
};
