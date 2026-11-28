import React, { useEffect } from 'react';
import { X, Sparkles, Tag } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

export const GalleryLightbox: React.FC = () => {
  const { lightboxItem, closeLightbox, openCustomOrder, config } = useBakery();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    if (lightboxItem) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [lightboxItem, closeLightbox]);

  if (!lightboxItem) return null;

  const inquiryWhatsAppUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I saw this photo in your gallery: "${lightboxItem.title}" (${lightboxItem.category}).
Can I order a similar cake/item for my upcoming celebration?
Photo link: ${lightboxItem.image}`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Background click to dismiss */}
      <div className="absolute inset-0" onClick={closeLightbox} />

      {/* Modal Dialog Container */}
      <div className="relative bg-[#FFF8EF] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-[#EADCCB] z-10 flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button
          onClick={closeLightbox}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#3B2118]/80 hover:bg-[#3B2118] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Image Container */}
        <div className="md:w-3/5 bg-black flex items-center justify-center overflow-hidden max-h-[50vh] md:max-h-[90vh]">
          <img
            src={lightboxItem.image}
            alt={lightboxItem.title}
            className="w-full h-full object-contain md:object-cover"
          />
        </div>

        {/* Right: Info & Inquiry Actions */}
        <div className="md:w-2/5 p-6 sm:p-8 flex flex-col justify-between text-left overflow-y-auto">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-[#EADCCB]/60 text-[#751F2B] text-xs font-bold px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
              <span>{lightboxItem.category}</span>
            </div>

            <h3 className="font-serif-heading text-2xl font-bold text-[#3B2118] leading-snug mb-3">
              {lightboxItem.title}
            </h3>

            <p className="text-sm text-[#3B2118]/80 leading-relaxed mb-6">
              {lightboxItem.description}
            </p>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3B2118]/60">
                <Tag className="w-3.5 h-3.5 text-[#C89555]" />
                <span>Tags / Style:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {lightboxItem.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-white border border-[#EADCCB] text-[#3B2118] text-xs px-2.5 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#EADCCB]/80 space-y-3">
            <p className="text-xs text-[#3B2118]/70">
              Want this exact design or a custom variation for your celebration?
            </p>

            <button
              type="button"
              onClick={() => {
                closeLightbox();
                openCustomOrder(
                  `I like the "${lightboxItem.title}" design (${lightboxItem.category}). Can we make something similar for my celebration?`
                );
              }}
              className="w-full bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] py-3 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Request a Custom Version</span>
            </button>

            <a
              href={inquiryWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Inquire This Design on WhatsApp</span>
            </a>

            <button
              onClick={closeLightbox}
              className="w-full bg-[#EADCCB]/40 hover:bg-[#EADCCB]/70 text-[#3B2118] py-2.5 rounded-full font-medium text-xs transition-colors"
            >
              Back to Gallery
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

