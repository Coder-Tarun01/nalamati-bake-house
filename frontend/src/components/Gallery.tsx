import React, { useEffect, useMemo, useState } from 'react';
import { Camera, ChevronDown, Sparkles, ZoomIn } from 'lucide-react';
import { api, type GalleryImage } from '../admin/api';
import { subscribeLive } from '../admin/liveEvents';
import type { GalleryItem } from '../types/bakery';
import { useBakery } from '../context/BakeryContext';
import { WhatsAppIcon } from './WhatsAppIcon';
import { CustomOrderButton } from './CustomOrderButton';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

const toLightboxItem = (item: GalleryImage): GalleryItem => ({
  id: item.id,
  title: item.title,
  category: item.category as GalleryItem['category'],
  description: item.description,
  image: item.image,
  tags: item.tags,
});

export const Gallery: React.FC = () => {
  const { openLightbox, config } = useBakery();
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isExpanded, setIsExpanded] = useState(false);

  // Photos live in the database and are uploaded from Admin → Gallery. Nothing is hard-coded.
  const refresh = async () => {
    try {
      const list = await api.listGallery();
      setItems(list);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load the gallery.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    // Live: the shared SSE stream (or a focus/poll revalidation) refetches on every open device.
    return subscribeLive('gallery', () => void refresh());
  }, []);

  // Only advertise filters that actually have photos behind them.
  const categories = useMemo(() => {
    const present = new Set(items.map((item) => item.category));
    return ['All', ...Array.from(present)];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const visibleItems = useMemo(() => {
    if (isExpanded || filteredItems.length <= 6) return filteredItems;
    return filteredItems.slice(0, 6);
  }, [filteredItems, isExpanded]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setIsExpanded(false);
  };

  const askForPhotosUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, could you share photos of your latest cakes and bakes?`
  );

  return (
    <section id="gallery" className="py-20 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
            Visual Portfolio
          </div>
          <h2 className="font-serif-heading text-3xl sm:text-4xl md:text-5xl text-[#3B2118] font-bold tracking-tight">
            The Bakery Photo Gallery
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#3B2118]/80 leading-relaxed font-normal">
            A glimpse into our ovens, custom celebration tiers, morning pastries, and storefront
            boutique. Click any image to view details or order that design.
          </p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="rounded-3xl bg-[#EADCCB]/40 animate-pulse aspect-4/3 sm:aspect-square"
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
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="font-serif-heading text-xl font-bold text-[#3B2118] mb-2">
              Photos are on the way
            </h3>
            <p className="text-xs sm:text-sm text-[#3B2118]/70 leading-relaxed max-w-md mx-auto">
              We are photographing our latest celebration cakes and morning bakes. Message us on
              WhatsApp and we will gladly share pictures of recent creations.
            </p>
            <a
              href={askForPhotosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-5 py-3 rounded-full font-bold text-xs sm:text-sm transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Ask for photos on WhatsApp
            </a>
          </div>
        )}
        {!isLoading && items.length > 0 && (
          <>
            {/* Category Filter Tabs — only categories that have photos */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => handleCategorySelect(category)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C89555] text-[#26140D] font-bold shadow-md'
                        : 'bg-white text-[#3B2118] border border-[#EADCCB] hover:bg-[#EADCCB]/40'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleItems.map((item) => (
                <GalleryCard
                  key={item.id}
                  item={item}
                  onSelect={() => openLightbox(toLightboxItem(item))}
                />
              ))}
            </div>

            {/* View More Button if more than 6 cards */}
            {filteredItems.length > 6 && (
              <div className="mt-10 sm:mt-12 text-center flex flex-col items-center justify-center">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="inline-flex items-center gap-2 bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] font-bold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 group cursor-pointer"
                >
                  <span>
                    {isExpanded
                      ? 'Show Less Photos'
                      : `View More Gallery Photos (${filteredItems.length - 6} more)`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : 'group-hover:translate-y-0.5'
                    }`}
                  />
                </button>
                <p className="text-xs text-[#3B2118]/60 mt-2.5 font-medium">
                  Showing {visibleItems.length} of {filteredItems.length} gallery moments
                </p>
              </div>
            )}

            <div className="mt-10 sm:mt-12 rounded-3xl border border-[#C89555]/40 bg-[#C89555]/10 px-5 py-6 text-center">
              <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118]">
                Saw a design you love?
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#3B2118]/75 leading-relaxed max-w-xl mx-auto">
                Tell us the occasion, weight and design you have in mind — we will quote a custom
                version on WhatsApp.
              </p>
              <CustomOrderButton label="Request a Custom Cake" className="mt-4" />
            </div>

            <div className="mt-10 text-center">
              <p className="text-xs text-[#3B2118]/60 italic">
                *Every photo above is one of our own bakes, uploaded by our team.
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
};



interface GalleryCardProps {
  item: GalleryImage;
  onSelect: () => void;
}

const GalleryCard: React.FC<GalleryCardProps> = ({ item, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      className="group relative rounded-3xl overflow-hidden bg-white border border-[#EADCCB] shadow-2xs hover:shadow-2xl transition-all duration-300 cursor-pointer aspect-4/3 sm:aspect-square flex flex-col justify-end"
    >
      <img
        src={item.image}
        alt={item.title}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
        loading="lazy"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#3B2118]/90 via-[#3B2118]/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

      <div className="absolute top-4 left-4 z-10">
        <span className="bg-[#FFF8EF]/95 backdrop-blur-xs text-[#3B2118] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
          {item.category}
        </span>
      </div>

      <div className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-xs">
        <ZoomIn className="w-4 h-4 text-[#C89555]" />
      </div>

      <div className="relative z-10 p-6 text-left text-white transform transition-transform duration-300">
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] bg-white/20 text-[#FFF8EF] px-2 py-0.5 rounded backdrop-blur-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        <h3 className="font-serif-heading text-lg sm:text-xl font-bold leading-tight group-hover:text-[#DBA76A] transition-colors">
          {item.title}
        </h3>
        {item.description && (
          <p className="text-xs text-[#FFF8EF]/80 line-clamp-2 mt-1 hidden sm:block">
            {item.description}
          </p>
        )}
        <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-[#DBA76A]">
          <span>Click to view details & inquire</span>
          <span>→</span>
        </div>
      </div>
    </div>
  );
};
