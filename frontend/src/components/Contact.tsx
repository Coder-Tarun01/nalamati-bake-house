import React, { useState } from 'react';
import { Phone, MapPin, Clock, Mail, Sparkles, AlertCircle, Truck } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { InstagramIcon } from './InstagramIcon';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

export const Contact: React.FC = () => {
  const { config, showToast } = useBakery();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    eventType: 'Birthday Cake',
    eventDate: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validate form
  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = 'Please provide your name.';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Please provide your phone or WhatsApp number.';
    } else if (formData.phone.replace(/[^0-9]/g, '').length < 7) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim()) {
      errs.message = 'Please provide a message or inquiry details.';
    }
    return errs;
  };

  // Single form action: validate, then forward the inquiry to WhatsApp
  const handleSendToWhatsApp = (e?: React.FormEvent) => {
    e?.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('Please complete the highlighted fields before sending.');
      return;
    }
    setErrors({});

    const msg = `🍰 *WEBSITE CONTACT INQUIRY - ${config.brandName.toUpperCase()}*\n` +
      `• *Name:* ${formData.name || 'Not provided'}\n` +
      `• *Phone/WhatsApp:* ${formData.phone || 'Not provided'}\n` +
      `• *Email:* ${formData.email || 'Not provided'}\n` +
      `• *Inquiry / Event:* ${formData.eventType}\n` +
      (formData.eventDate ? `• *Event Date:* ${formData.eventDate}\n` : '') +
      `• *Message:* ${formData.message || 'I would like to inquire about bakery availability.'}`;

    const url = buildWhatsAppUrl(config.whatsappNumberRaw, msg);
    window.open(url, '_blank');
    showToast('Opening WhatsApp with your inquiry details...');
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I'm looking to visit your bakery or order for an upcoming celebration!`
  );

  // Display handle derived from the configured profile URL (e.g. "@nalamatibakehouse").
  const instagramHandle = config.socialLinks.instagram
    ? `@${config.socialLinks.instagram.replace(/\/+$/, '').split('/').pop()}`
    : '';

  return (
    <section id="contact" className="py-20 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
            Get In Touch
          </div>
          <h2 className="font-serif-heading text-3xl sm:text-4xl md:text-5xl text-[#3B2118] font-bold tracking-tight">
            Contact & Bakery Location
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#3B2118]/80 leading-relaxed font-normal">
            We are here to help make your occasions sweeter. Visit our bakery counter, call our order desk, or send a quick WhatsApp message.
          </p>
        </div>

        {/* 2-Column Layout: Left Contact Cards & Map, Right Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Business Details & Map */}
          <div className="lg:col-span-5 space-y-6 text-left">
            
            {/* Quick Contact Information Box */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EADCCB] shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#EADCCB]/60">
                <h3 className="font-serif-heading text-xl font-bold text-[#3B2118]">
                  Bakery Information
                </h3>
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Ovens Active
                </span>
              </div>

              {/* Phone Click-to-Call */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] shrink-0">
                  <Phone className="w-5 h-5 text-[#C89555]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#3B2118]/50">Phone Desk</p>
                  <a
                    href={`tel:${config.phoneNumberRaw}`}
                    className="text-base font-bold text-[#3B2118] hover:text-[#751F2B] transition-colors"
                  >
                    {config.phoneNumber}
                  </a>
                  <p className="text-[11px] text-[#3B2118]/60">Click to call directly</p>
                </div>
              </div>

              {/* WhatsApp Quick Link */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#3B2118]/50">WhatsApp Orders</p>
                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-bold text-emerald-700 hover:text-emerald-800 transition-colors inline-flex items-center gap-1"
                  >
                    <span>{config.whatsappNumber}</span>
                    <span className="text-xs bg-[#25D366] text-white px-2 py-0.5 rounded-full font-sans">Chat</span>
                  </a>
                  <p className="text-[11px] text-[#3B2118]/60">Fastest response for custom orders</p>
                </div>
              </div>

              {/* Instagram Quick Link */}
              {config.socialLinks.instagram && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center shrink-0">
                    <InstagramIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-[#3B2118]/50">Instagram</p>
                    <a
                      href={config.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-[#3B2118] hover:text-[#751F2B] transition-colors inline-flex items-center gap-1"
                    >
                      <span>{instagramHandle}</span>
                      <span className="text-xs bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white px-2 py-0.5 rounded-full font-sans">
                        Follow
                      </span>
                    </a>
                    <p className="text-[11px] text-[#3B2118]/60">Fresh bakes, new arrivals & daily stories</p>
                  </div>
                </div>
              )}

              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] shrink-0">
                  <MapPin className="w-5 h-5 text-[#751F2B]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#3B2118]/50">Bakery Address</p>
                  <p className="text-sm font-semibold text-[#3B2118]">{config.address}</p>
                  <p className="text-xs text-[#3B2118]/70">{config.cityStateZip}</p>
                  <a
                    href={config.googleMapsDirectionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#C89555] font-bold hover:underline mt-1 inline-block"
                  >
                    Get Driving Directions →
                  </a>
                </div>
              </div>

              {/* Service Area & Delivery Coverage */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] shrink-0">
                  <Truck className="w-5 h-5 text-[#C89555]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#3B2118]/50">Service Area</p>
                  <p className="text-sm font-semibold text-[#3B2118]">
                    Kakinada &amp; Surrounding Areas
                  </p>
                  <p className="text-[11px] text-[#3B2118]/60">
                    Freshly baked &amp; delivered exclusively in Kakinada and surrounding areas.
                    Delivery charges vary by place and distance.
                  </p>
                </div>
              </div>

              {/* Opening Hours */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#C89555] shrink-0">
                  <Clock className="w-5 h-5 text-[#C89555]" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase text-[#3B2118]/50">Opening Hours</p>
                  <p className="text-xs font-medium text-[#3B2118]">{config.openingHours.weekdays}</p>
                  <p className="text-xs font-medium text-[#3B2118]">{config.openingHours.weekends}</p>
                  <p className="text-[11px] text-[#751F2B] italic">{config.openingHours.holidays}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#3B2118] shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase text-[#3B2118]/50">Email Inquiries</p>
                  <a
                    href={`mailto:${config.email}`}
                    className="text-xs font-semibold text-[#3B2118] hover:text-[#751F2B] break-words"
                  >
                    {config.email}
                  </a>
                </div>
              </div>

            </div>

            {/* Embedded Google Maps location — the exact pin shared by the bakery */}
            <div className="bg-white rounded-3xl overflow-hidden border border-[#EADCCB] shadow-2xs">
              <div className="p-3 bg-[#3B2118] text-white flex items-center justify-between text-xs px-4">
                <span className="font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C89555]" />
                  Google Maps Location
                </span>
                <a
                  href={config.googleMapsPlaceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded font-semibold transition-colors"
                >
                  Open in Maps ↗
                </a>
              </div>
              <div className="relative h-64 w-full bg-[#EADCCB]/30">
                <iframe
                  title={`${config.brandName} location on Google Maps`}
                  src={config.googleMapsEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full"
                />
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Contact & Celebration Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-[#EADCCB] shadow-xl text-left">
            
            <div className="mb-6">
              <h3 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#3B2118] mb-2">
                Send Us a Message
              </h3>
              <p className="text-xs sm:text-sm text-[#3B2118]/70 leading-relaxed">
                Whether you have a flavor question, require a dietary consultation, or want to reserve a custom date, fill out the form below.
              </p>
            </div>

            <form onSubmit={handleSendToWhatsApp} className="space-y-4">
                
                {/* Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Eleanor Vance"
                      className={`w-full bg-[#FFF8EF]/50 border rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:ring-2 transition-all ${
                        errors.name
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-[#EADCCB] focus:border-[#C89555] focus:ring-[#C89555]/20'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +91 95177 57777"
                      className={`w-full bg-[#FFF8EF]/50 border rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:ring-2 transition-all ${
                        errors.phone
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-[#EADCCB] focus:border-[#C89555] focus:ring-[#C89555]/20'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email & Event Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. eleanor@example.com"
                      className={`w-full bg-[#FFF8EF]/50 border rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:ring-2 transition-all ${
                        errors.email
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-[#EADCCB] focus:border-[#C89555] focus:ring-[#C89555]/20'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                      Inquiry Category
                    </label>
                    <select
                      value={formData.eventType}
                      onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                      className="w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20"
                    >
                      <option value="Birthday Cake">Birthday Cake</option>
                      <option value="Wedding Cake">Wedding Cake</option>
                      <option value="Reception / Large Gathering">Reception / Large Gathering</option>
                      <option value="Custom Theme Cake">Custom Theme Cake</option>
                      <option value="2 kg+ / Custom Quote">2 kg+ / Custom Quote</option>
                      <option value="Corporate / Large Event">Corporate / Large Event</option>
                      <option value="General Bakery Question">General Bakery Question</option>
                    </select>
                  </div>
                </div>

                {/* Preferred Date */}
                <div>
                  <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                    Target Celebration / Delivery Date
                  </label>
                  <input
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    className="w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5">
                    Your Message / Cake Requirements *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us about the flavor, size/servings, dietary needs (eggless, gluten-free note), and any specific text or design you'd love..."
                    className={`w-full bg-[#FFF8EF]/50 border rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] focus:outline-none focus:ring-2 transition-all ${
                      errors.message
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#EADCCB] focus:border-[#C89555] focus:ring-[#C89555]/20'
                    }`}
                  />
                  {errors.message && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Single action: the inquiry is delivered through WhatsApp */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px]"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Send via WhatsApp</span>
                  </button>
                  <p className="text-[11px] text-[#3B2118]/60 text-center mt-2">
                    Opens WhatsApp with your inquiry details filled in. We reply during bakery hours.
                  </p>
                </div>

            </form>

          </div>

        </div>

      </div>
    </section>
  );
};

