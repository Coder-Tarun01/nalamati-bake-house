import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl, createProductOrderMessage } from '../config/bakeryConfig';

export const WhatsAppOrderModal: React.FC = () => {
  const { activeOrderProduct, closeOrderModal, config, addToCart, showToast } = useBakery();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [isEggless, setIsEggless] = useState<boolean>(false);
  const [customMessage, setCustomMessage] = useState<string>('');
  const [deliveryDate, setDeliveryDate] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');

  useEffect(() => {
    if (activeOrderProduct) {
      setSelectedSize(activeOrderProduct.sizes?.[0] || activeOrderProduct.unit || 'Standard');
      setIsEggless(false);
      setCustomMessage('');
      setDeliveryDate('');
      setCustomerNotes('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [activeOrderProduct]);

  if (!activeOrderProduct) return null;

  const orderMessage = createProductOrderMessage({
    bakeryName: config.brandName,
    productName: activeOrderProduct.name,
    price: `${config.currencySymbol}${activeOrderProduct.price.toLocaleString('en-IN')} (${activeOrderProduct.unit || 'standard'})`,
    size: selectedSize,
    isEggless: activeOrderProduct.isEgglessAvailable ? isEggless : undefined,
    customMessage: customMessage.trim() || undefined,
    deliveryDate: deliveryDate.trim() || undefined,
    customerNotes: customerNotes.trim() || undefined,
  });

  const whatsAppUrl = buildWhatsAppUrl(config.whatsappNumberRaw, orderMessage);

  const handleSendWhatsApp = () => {
    window.open(whatsAppUrl, '_blank');
    closeOrderModal();
    showToast('Redirecting to WhatsApp to send your order details...');
  };

  const handleAddToBag = () => {
    addToCart(activeOrderProduct, selectedSize, isEggless, customMessage);
    closeOrderModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={closeOrderModal} />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#EADCCB] z-10 text-left">
        
        {/* Header with image preview */}
        <div className="relative h-48 sm:h-56 overflow-hidden bg-[#3B2118]">
          <img
            src={activeOrderProduct.image}
            alt={activeOrderProduct.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          {/* Close button */}
          <button
            onClick={closeOrderModal}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#3B2118] flex items-center justify-center shadow-md transition-transform hover:scale-105"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Product info banner on image */}
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#C89555] px-2.5 py-0.5 rounded-md inline-block mb-1 shadow-xs">
              {activeOrderProduct.category}
            </span>
            <h3 className="font-serif-heading text-xl sm:text-2xl font-bold leading-tight">
              {activeOrderProduct.name}
            </h3>
            <p className="text-xs text-[#FFF8EF]/80 mt-0.5">
              Guide Price: <strong>{config.currencySymbol}{activeOrderProduct.price.toLocaleString('en-IN')}</strong> ({activeOrderProduct.unit || 'Standard'})
            </p>
          </div>
        </div>

        {/* Modal Form Content */}
        <div className="p-6 sm:p-8 space-y-6">
          
          <p className="text-xs sm:text-sm text-[#3B2118]/80 leading-relaxed">
            {activeOrderProduct.description}
          </p>

          {/* Size / Weight Selection */}
          {activeOrderProduct.sizes && activeOrderProduct.sizes.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-2">
                Select Size / Weight / Quantity:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeOrderProduct.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                      selectedSize === size
                        ? 'bg-[#3B2118] text-white border-[#3B2118] shadow-xs'
                        : 'bg-[#FFF8EF] text-[#3B2118] border-[#EADCCB] hover:border-[#3B2118]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Eggless Option (if available) */}
          {activeOrderProduct.isEgglessAvailable && (
            <div className="bg-[#FFF8EF] p-4 rounded-2xl border border-[#EADCCB] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#3B2118]">
                  🌱 Dietary Preference: Eggless
                </p>
                <p className="text-[11px] text-[#3B2118]/70">
                  Prepared using 100% vegetarian ingredients without compromising taste.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEggless(!isEggless)}
                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                  isEggless ? 'bg-emerald-600' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    isEggless ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Inscription / Message on Cake (for cakes) */}
          {(activeOrderProduct.category.includes('Cake') || activeOrderProduct.category === 'Desserts') && (
            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Message to Inscribe on Cake (Optional):
              </label>
              <input
                type="text"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder='e.g. "Happy 30th Birthday Lucas!" or "Congratulations!"'
                className="w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20"
              />
            </div>
          )}

          {/* Delivery / Pickup Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Preferred Date & Time:
              </label>
              <input
                type="text"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                placeholder="e.g. Tomorrow by 4:00 PM"
                className="w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Preparation Time:
              </label>
              <p className="text-xs text-[#751F2B] font-semibold bg-[#FFF8EF] border border-[#EADCCB] rounded-xl px-4 py-3">
                ⏱ {activeOrderProduct.preparationTime || 'Same-day orders welcome'}
              </p>
            </div>
          </div>

          {/* Special notes */}
          <div>
            <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
              Special Instructions / Dietary Notes:
            </label>
            <textarea
              rows={2}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="e.g. Please include sparkling candles, or pack in separate boxes..."
              className="w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-2 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
            />
          </div>

          {/* WhatsApp Message Preview Box */}
          <div className="bg-[#EADCCB]/30 rounded-2xl p-4 border border-[#EADCCB]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#3B2118]/60 mb-1 flex items-center gap-1">
              <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
              WhatsApp Message Preview:
            </p>
            <pre className="text-[11px] text-[#3B2118]/80 font-mono whitespace-pre-wrap leading-relaxed max-h-24 overflow-y-auto">
              {orderMessage}
            </pre>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleSendWhatsApp}
              className="w-full sm:flex-1 bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px]"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Send Order on WhatsApp</span>
            </button>

            <button
              onClick={handleAddToBag}
              className="w-full sm:w-auto bg-[#FFF8EF] hover:bg-[#EADCCB] text-[#3B2118] border border-[#EADCCB] py-3.5 px-6 rounded-full font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Plus className="w-4 h-4" />
              <span>Add to Bag</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
