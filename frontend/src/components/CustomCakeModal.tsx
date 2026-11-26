import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

export const CustomCakeModal: React.FC = () => {
  const { isCustomCakeModalOpen, setIsCustomCakeModalOpen, config, showToast } = useBakery();

  const [occasion, setOccasion] = useState('Birthday Celebration');
  const [servings, setServings] = useState('10-15 Guests (1.5 kg)');
  const [flavor, setFlavor] = useState('Belgian Dark Chocolate Ganache');
  const [isEggless, setIsEggless] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [themeNotes, setThemeNotes] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  useEffect(() => {
    if (isCustomCakeModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isCustomCakeModalOpen]);

  if (!isCustomCakeModalOpen) return null;

  const buildCustomInquiryMessage = () => {
    let msg = `🎂 *CUSTOM CAKE INQUIRY - ${config.brandName.toUpperCase()}*\n`;
    msg += `Hello ${config.brandName},\n`;
    msg += `I would like to inquire about a bespoke celebration cake:\n\n`;
    msg += `• *Occasion:* ${occasion}\n`;
    msg += `• *Guest Count / Weight:* ${servings}\n`;
    msg += `• *Preferred Flavor:* ${flavor}\n`;
    msg += `• *Dietary Option:* ${isEggless ? 'Eggless (Vegetarian)' : 'Regular'}\n`;
    if (customMessage.trim()) {
      msg += `• *Inscription on Cake:* "${customMessage.trim()}"\n`;
    }
    if (eventDate.trim()) {
      msg += `• *Target Event Date:* ${eventDate.trim()}\n`;
    }
    if (customerName.trim()) {
      msg += `• *Customer Name:* ${customerName.trim()}\n`;
    }
    if (customerPhone.trim()) {
      msg += `• *Contact Phone:* ${customerPhone.trim()}\n`;
    }
    if (themeNotes.trim()) {
      msg += `• *Design & Theme Details:* ${themeNotes.trim()}\n`;
    }
    msg += `\nI will also attach my photo inspiration / Pinterest reference in this chat. Please provide estimated pricing and availability. Thank you!`;
    return msg;
  };

  const handleSendToWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = buildCustomInquiryMessage();
    const url = buildWhatsAppUrl(config.whatsappNumberRaw, msg);
    window.open(url, '_blank');
    setIsCustomCakeModalOpen(false);
    showToast('Redirecting to WhatsApp to send your custom cake inquiry!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={() => setIsCustomCakeModalOpen(false)} />

      {/* Modal Dialog */}
      <div className="relative bg-[#FFF8EF] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#EADCCB] z-10 text-left">
        
        {/* Header Bar */}
        <div className="bg-[#3B2118] text-white p-6 rounded-t-3xl relative">
          <button
            onClick={() => setIsCustomCakeModalOpen(false)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#3B2118] flex items-center justify-center transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 bg-[#C89555]/30 text-[#DBA76A] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Bespoke Celebration Studio
          </div>
          <h3 className="font-serif-heading text-2xl font-bold leading-tight">
            Design Your Custom Celebration Cake
          </h3>
          <p className="text-xs text-[#FFF8EF]/80 mt-1">
            Fill in your preferred celebration details and connect directly with our head pastry artist.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSendToWhatsApp} className="p-6 sm:p-8 space-y-5">
          
          {/* Occasion & Guest Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Celebration Occasion *
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              >
                <option value="Birthday Celebration">Birthday Celebration</option>
                <option value="Wedding Masterpiece">Wedding Masterpiece</option>
                <option value="Anniversary Cake">Anniversary Cake</option>
                <option value="Baby Shower / Gender Reveal">Baby Shower / Gender Reveal</option>
                <option value="Graduation / Milestone">Graduation / Milestone</option>
                <option value="Corporate / Company Gala">Corporate / Company Gala</option>
                <option value="Other Custom Theme">Other Custom Theme</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Expected Servings / Weight *
              </label>
              <select
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              >
                <option value="Small: 6-8 Guests (1 kg)">Small: 6-8 Guests (1 kg)</option>
                <option value="Medium: 10-15 Guests (1.5 kg)">Medium: 10-15 Guests (1.5 kg)</option>
                <option value="Large: 20-25 Guests (2.5 kg)">Large: 20-25 Guests (2.5 kg)</option>
                <option value="2-Tier: 30-40 Guests (3.5 kg)">2-Tier: 30-40 Guests (3.5 kg)</option>
                <option value="3-Tier: 50+ Guests (5+ kg)">3-Tier: 50+ Guests (5+ kg)</option>
              </select>
            </div>
          </div>

          {/* Flavor Selection */}
          <div>
            <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
              Preferred Cake & Filling Flavor *
            </label>
            <select
              value={flavor}
              onChange={(e) => setFlavor(e.target.value)}
              className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
            >
              <option value="Belgian Dark Chocolate Ganache">Belgian Dark Chocolate Ganache</option>
              <option value="Madagascar Bourbon Vanilla & Fresh Berries">Madagascar Bourbon Vanilla & Fresh Berries</option>
              <option value="Lotus Biscoff Salted Caramel">Lotus Biscoff Salted Caramel</option>
              <option value="Classic Red Velvet Cream Cheese">Classic Red Velvet Cream Cheese</option>
              <option value="Nutella Hazelnut Praline">Nutella Hazelnut Praline</option>
              <option value="Mango Passionfruit (Seasonal)">Mango Passionfruit (Seasonal)</option>
              <option value="Earl Grey Lavender White Chocolate">Earl Grey Lavender White Chocolate</option>
              <option value="Custom Flavor Request (Let's discuss)">Custom Flavor Request (Let's discuss)</option>
            </select>
          </div>

          {/* Eggless Option */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#EADCCB] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#3B2118]">
                🌱 Dietary Preference: Eggless Sponge
              </p>
              <p className="text-[11px] text-[#3B2118]/70">
                Crafted using our secret egg-free buttermilk & yogurt recipe.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEggless(!isEggless)}
              className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                isEggless ? 'bg-emerald-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform ${
                  isEggless ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Inscription & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Message on Cake (Optional)
              </label>
              <input
                type="text"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder='e.g. "Happy 10th Anniversary!"'
                className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Target Celebration Date *
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              />
            </div>
          </div>

          {/* Design Notes */}
          <div>
            <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
              Theme, Color Scheme & Design Ideas
            </label>
            <textarea
              rows={3}
              value={themeNotes}
              onChange={(e) => setThemeNotes(e.target.value)}
              placeholder="Describe your vision (colors, cartoon character, vintage Lambeth piping, fresh flowers, gold leaf, or link to a reference image)..."
              className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
            />
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Your Name (Optional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rachel Adams"
                className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                Your Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. +91 95177 57777"
                className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px]"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Send Custom Cake Inquiry via WhatsApp</span>
            </button>
            <p className="text-[11px] text-[#3B2118]/60 text-center mt-2">
              Opens WhatsApp directly with your configured specifications. You can attach reference images directly in the chat.
            </p>
          </div>

        </form>

      </div>

    </div>
  );
};
