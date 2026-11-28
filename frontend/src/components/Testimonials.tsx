import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle, ChevronDown, MessageSquareQuote, Quote, Sparkles, Star } from 'lucide-react';
import { api, type TestimonialRecord } from '../admin/api';
import { subscribeLive } from '../admin/liveEvents';
import { useBakery } from '../context/BakeryContext';
import { WhatsAppIcon } from './WhatsAppIcon';
import { CustomOrderButton } from './CustomOrderButton';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

export const Testimonials: React.FC = () => {
  const { config } = useBakery();
  const [items, setItems] = useState<TestimonialRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Reviews are real rows added from Admin → Testimonials; nothing is hard-coded.
  const refresh = async () => {
    try {
      const list = await api.listTestimonials();
      setItems(list);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load the reviews.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    // Live: the shared SSE stream (or a focus/poll revalidation) refetches on every open device.
    return subscribeLive('testimonials', () => void refresh());
  }, []);

  // Ratings are derived from the real reviews, never typed in by hand.
  const stats = useMemo(() => {
    if (items.length === 0) return null;
    const total = items.reduce((sum, item) => sum + item.rating, 0);
    return { count: items.length, average: (total / items.length).toFixed(1) };
  }, [items]);

  const visibleTestimonials = isExpanded || items.length <= 6 ? items : items.slice(0, 6);

  const shareFeedbackUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I ordered from you recently and would like to share my feedback.`
  );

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
            Every celebration cake and morning pastry is baked to bring genuine smiles. Here is what
            customers share about {config.brandName}.
          </p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="h-52 rounded-3xl bg-[#EADCCB]/40 animate-pulse"
              />
            ))}
          </div>
        )}

        {!isLoading && loadError !== '' && (
          <p className="max-w-xl mx-auto text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-center">
            {loadError} Please refresh the page in a moment.
          </p>
        )}

        {!isLoading && loadError === '' && items.length === 0 && (
          <div className="bg-white rounded-3xl border border-dashed border-[#EADCCB] px-6 py-14 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-full bg-[#EADCCB]/40 text-[#751F2B] flex items-center justify-center mx-auto mb-4">
              <MessageSquareQuote className="w-6 h-6" />
            </div>
            <h3 className="font-serif-heading text-xl font-bold text-[#3B2118] mb-2">
              No reviews published yet
            </h3>
            <p className="text-xs sm:text-sm text-[#3B2118]/70 leading-relaxed max-w-md mx-auto">
              We only publish reviews we have actually received. Ordered from us recently? Send us
              your feedback on WhatsApp — with your permission we will share it here.
            </p>
            <a
              href={shareFeedbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-5 py-3 rounded-full font-bold text-xs sm:text-sm transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Share your feedback
            </a>
          </div>
        )}


        {!isLoading && items.length > 0 && (
          <>
            {/* Testimonials Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleTestimonials.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EADCCB] shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between text-left group hover:-translate-y-1 relative"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="flex text-[#C89555]"
                        aria-label={`${item.rating} out of 5 stars`}
                      >
                        {[...Array(item.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <Quote className="w-5 h-5 text-[#EADCCB]" />
                    </div>

                    <p className="text-xs sm:text-sm text-[#3B2118]/85 leading-relaxed italic mb-6">
                      "{item.review}"
                    </p>
                  </div>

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

                    <span className="text-[10px] text-[#3B2118]/50 text-right">
                      {item.location}
                      {item.dateLabel ? ` · ${item.dateLabel}` : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* View More Button if more than 6 cards */}
            {items.length > 6 && (
              <div className="mt-10 sm:mt-12 text-center flex flex-col items-center justify-center">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="inline-flex items-center gap-2 bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] font-bold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 group cursor-pointer"
                >
                  <span>
                    {isExpanded
                      ? 'Show Less Reviews'
                      : `View More Customer Reviews (${items.length - 6} more)`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : 'group-hover:translate-y-0.5'
                    }`}
                  />
                </button>
                <p className="text-xs text-[#3B2118]/60 mt-2.5 font-medium">
                  Showing {visibleTestimonials.length} of {items.length} celebrant stories
                </p>
              </div>
            )}

            {/* Summary — computed from the published reviews */}
            {stats && (
              <div className="mt-10 sm:mt-12 bg-white max-w-xl mx-auto rounded-2xl p-4 sm:p-5 border border-[#EADCCB] shadow-xs grid grid-cols-3 gap-2 sm:gap-4 text-center divide-x divide-[#EADCCB]/80">
                <div className="px-1 sm:px-2">
                  <p className="text-lg sm:text-2xl font-bold text-[#3B2118]">
                    {stats.average} / 5.0
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-[#3B2118]/60 mt-0.5">
                    Average Rating
                  </p>
                </div>
                <div className="px-1 sm:px-2">
                  <p className="text-lg sm:text-2xl font-bold text-[#751F2B]">{stats.count}</p>
                  <p className="text-[10px] sm:text-[11px] text-[#3B2118]/60 mt-0.5">
                    Published {stats.count === 1 ? 'Review' : 'Reviews'}
                  </p>
                </div>
                <div className="px-1 sm:px-2">
                  <p className="text-lg sm:text-2xl font-bold text-[#C89555]">100%</p>
                  <p className="text-[10px] sm:text-[11px] text-[#3B2118]/60 mt-0.5">Real Butter</p>
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-10 rounded-3xl border border-[#C89555]/40 bg-[#C89555]/10 px-5 py-6 text-center">
          <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118]">
            Ready to celebrate?
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#3B2118]/75 leading-relaxed max-w-xl mx-auto">
            Tell us your occasion, weight and design — we will quote your custom cake on WhatsApp.
          </p>
          <CustomOrderButton label="Request a Custom Cake" className="mt-4" />
        </div>
      </div>
    </section>
  );
};
