import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useBakery } from '../context/BakeryContext';
import { useDialog } from './dialogs/useDialog';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { isChocolateFlavour } from '../utils/pricing';

/** Occasions and weights that go through the quote flow instead of the fixed-price menu. */
const OCCASIONS = [
  'Birthday',
  'Wedding',
  'Reception',
  'Anniversary',
  'Baby Shower / Gender Reveal',
  'Corporate / Company Event',
  'Other Celebration',
];

const WEIGHTS = ['2 kg', '3 kg', '4 kg', '5 kg', '6 kg', '8 kg or more'];

const FLAVOURS = [
  'Vennilla',
  'Strawberry',
  'Butter Scotch',
  'Pine Apple',
  'Black Currant',
  'Milk Almond',
  'Black Forest',
  'Red Velvet',
  'Chocolate',
  'Belgium Chocolate',
  'Choco Almond',
  'Choco Chips',
  'Chocolate Truffle',
  'Custom Flavour (let us discuss)',
];

export const CustomCakeModal: React.FC = () => {
  const {
    isCustomCakeModalOpen,
    setIsCustomCakeModalOpen,
    customOrderNote,
    config,
    showToast,
  } = useBakery();
  const { confirm } = useDialog();

  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [servings, setServings] = useState(WEIGHTS[0]);
  const [flavor, setFlavor] = useState(FLAVOURS[0]);
  const [isEggless, setIsEggless] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [themeNotes, setThemeNotes] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // Chocolate cakes cannot be eggless — the same rule the API enforces.
  const egglessLocked = isChocolateFlavour(flavor);

  /** True once the customer has changed or typed anything worth protecting. */
  const isDirty =
    occasion !== OCCASIONS[0] ||
    servings !== WEIGHTS[0] ||
    flavor !== FLAVOURS[0] ||
    isEggless ||
    customMessage.trim() !== '' ||
    eventDate.trim() !== '' ||
    themeNotes.trim() !== '' ||
    customerName.trim() !== '' ||
    customerPhone.trim() !== '' ||
    deliveryAddress.trim() !== '';

  const resetForm = () => {
    setOccasion(OCCASIONS[0]);
    setServings(WEIGHTS[0]);
    setFlavor(FLAVOURS[0]);
    setIsEggless(false);
    setCustomMessage('');
    setEventDate('');
    setThemeNotes('');
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryAddress('');
  };

  /**
   * Closing never silently throws away work: if any detail has been entered we ask whether to
   * discard it, and "Keep editing" returns the customer to the form exactly as they left it.
   */
  const requestClose = async () => {
    if (!isDirty) {
      setIsCustomCakeModalOpen(false);
      return;
    }

    const discard = await confirm({
      title: 'Discard this custom order?',
      message:
        'You have already entered some details. Closing now will lose them — or choose "Keep editing" to finish your request.',
      confirmLabel: 'Discard details',
      cancelLabel: 'Keep editing',
      tone: 'danger',
    });

    if (!discard) return; // keep going with the details already entered

    resetForm();
    setIsCustomCakeModalOpen(false);
  };

  // Escape follows the same rules as the close button (kept in a ref so the listener stays stable).
  const requestCloseRef = useRef<() => void>(() => {});

  useEffect(() => {
    requestCloseRef.current = () => void requestClose();
  });

  useEffect(() => {
    if (!isCustomCakeModalOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      // Let an open native <select> handle Escape itself (it only closes its option list).
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'SELECT') return;

      requestCloseRef.current();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCustomCakeModalOpen]);

  useEffect(() => {
    if (isCustomCakeModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isCustomCakeModalOpen]);

  // When the form is opened from a specific design (gallery lightbox), pre-fill the design notes.
  useEffect(() => {
    if (isCustomCakeModalOpen && customOrderNote) {
      setThemeNotes(customOrderNote);
    }
  }, [isCustomCakeModalOpen, customOrderNote]);

  if (!isCustomCakeModalOpen) return null;

  const buildCustomInquiryMessage = () => {
    const eggless = egglessLocked ? false : isEggless;
    let msg = `🎂 *CUSTOM CAKE QUOTE REQUEST - ${config.brandName.toUpperCase()}*\n`;
    msg += `Hello ${config.brandName},\n`;
    msg += `I would like a quote for a celebration cake:\n\n`;
    msg += `• *Occasion:* ${occasion}\n`;
    msg += `• *Cake Weight:* ${servings}\n`;
    msg += `• *Flavour:* ${flavor}\n`;
    msg += `• *Egg Preference:* ${eggless ? 'Eggless (+ surcharge applies)' : 'Egg (standard)'}\n`;
    if (customMessage.trim()) {
      msg += `• *Message on Cake:* "${customMessage.trim()}"\n`;
    }
    if (eventDate.trim()) {
      msg += `• *Required Date:* ${eventDate.trim()}\n`;
    }
    if (themeNotes.trim()) {
      msg += `• *Design / Customisation Notes:* ${themeNotes.trim()}\n`;
    }

    msg += `\n*CUSTOMER DETAILS*\n`;
    if (customerName.trim()) msg += `• Name: ${customerName.trim()}\n`;
    if (customerPhone.trim()) msg += `• Phone: ${customerPhone.trim()}\n`;
    if (deliveryAddress.trim()) msg += `• Delivery Address: ${deliveryAddress.trim()}\n`;

    msg += `\nPlease confirm the final cake price and delivery charges. I can share reference photos in this chat. Thank you!`;
    return msg;
  };

  const handleSendToWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = buildCustomInquiryMessage();
    const url = buildWhatsAppUrl(config.whatsappNumberRaw, msg);
    window.open(url, '_blank');
    resetForm();
    setIsCustomCakeModalOpen(false);
    showToast('Redirecting to WhatsApp to send your custom cake inquiry!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={() => void requestClose()} />

      {/* Modal Dialog */}
      <div className="relative bg-[#FFF8EF] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#EADCCB] z-10 text-left">
        
        {/* Header Bar */}
        <div className="bg-[#3B2118] text-white p-6 rounded-t-3xl relative">
          <button
            onClick={() => void requestClose()}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#3B2118] flex items-center justify-center transition-colors"
            aria-label="Close custom order form"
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
            For 2 kg and above, or any custom design. Tell us the occasion, weight and design — we
            confirm the final cake price and delivery charges on WhatsApp.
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
                {OCCASIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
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
                {WEIGHTS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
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
              {FLAVOURS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {/* Eggless Option */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#EADCCB] flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#3B2118]">🌱 Eggless Sponge</p>
              <p className="text-[11px] text-[#3B2118]/70">
                {egglessLocked
                  ? 'Not available for chocolate flavours.'
                  : 'Available for non-chocolate flavours (+₹50 per 500g, +₹100 per 1kg).'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={!egglessLocked && isEggless}
              disabled={egglessLocked}
              onChange={(e) => setIsEggless(e.target.checked)}
              className="w-5 h-5 accent-[#1b5e20] disabled:opacity-40 shrink-0 mt-0.5"
              aria-label="Eggless sponge"
            />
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

          {/* Delivery Address */}
          <div>
            <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
              Delivery Address *
            </label>
            <textarea
              rows={2}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="House / flat, street, area, city, pincode"
              className="w-full bg-white border border-[#EADCCB] rounded-xl px-4 py-2 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
            />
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
            <button
              type="button"
              onClick={() => void requestClose()}
              className="mt-1 w-full text-[11px] font-semibold text-[#3B2118]/60 hover:text-[#751F2B] underline underline-offset-4 py-1"
            >
              Close form
            </button>
          </div>

        </form>

      </div>

    </div>
  );
};
