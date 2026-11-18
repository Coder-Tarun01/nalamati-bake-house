import React, { useState, useMemo } from 'react';
import { Sparkles, ZoomIn, ChevronDown } from 'lucide-react';
import { galleryData } from '../data/galleryData';
import type { GalleryItem } from '../types/bakery';
import { useBakery } from '../context/BakeryContext';

const GALLERY_CATEGORIES = [
  'All',
  'Birthday Cakes',
  'Chocolate Cakes',
  'Pastries',
  'Bakery Items',
  'Custom Cake Designs',
  'Storefront',
] as const;

export const Gallery: React.FC = () => {
  const { openLightbox } = useBakery();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isExpanded, setIsExpanded] = useState(false);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return galleryData;
    return galleryData.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const visibleItems = useMemo(() => {
    if (isExpanded || filteredItems.length <= 6) {
      return filteredItems;
    }
    return filteredItems.slice(0, 6);
  }, [filteredItems, isExpanded]);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setIsExpanded(false);
  };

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
            A glimpse into our ovens, custom celebration tiers, morning pastries, and storefront boutique. Click any image to view details or order that design.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {GALLERY_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#C89555] text-[#26140D] font-bold shadow-md'
                    : 'bg-white text-[#3B2118] border border-[#EADCCB] hover:bg-[#EADCCB]/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <GalleryCard key={item.id} item={item} onSelect={() => openLightbox(item)} />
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

        {/* Gallery Footer Note */}
        <div className="mt-12 text-center">
          <p className="text-xs text-[#3B2118]/60 italic">
            *Storefront & product images showcase representative artisanal creations. Custom variations welcome!
          </p>
        </div>

      </div>
    </section>
  );
};

interface GalleryCardProps {
  item: GalleryItem;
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
        onError={(e) => {
          e.currentTarget.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop';
        }}
      />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#3B2118]/90 via-[#3B2118]/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

      {/* Top Category Badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className="bg-[#FFF8EF]/95 backdrop-blur-xs text-[#3B2118] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
          {item.category}
        </span>
      </div>

      {/* Hover Zoom Icon */}
      <div className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-xs">
        <ZoomIn className="w-4 h-4 text-[#C89555]" />
      </div>

      {/* Content at Bottom */}
      <div className="relative z-10 p-6 text-left text-white transform transition-transform duration-300">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {item.tags.map((tag, i) => (
            <span key={i} className="text-[10px] bg-white/20 text-[#FFF8EF] px-2 py-0.5 rounded backdrop-blur-xs">
              #{tag}
            </span>
          ))}
        </div>
        <h3 className="font-serif-heading text-lg sm:text-xl font-bold leading-tight group-hover:text-[#DBA76A] transition-colors">
          {item.title}
        </h3>
        <p className="text-xs text-[#FFF8EF]/80 line-clamp-2 mt-1 hidden sm:block">
          {item.description}
        </p>
        <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-[#DBA76A]">
          <span>Click to view details & inquire</span>
          <span>→</span>
        </div>
      </div>
    </div>
  );
};
