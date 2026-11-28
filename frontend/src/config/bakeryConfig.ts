import type { BakeryConfig } from '../types/bakery';

/**
 * BAKERY BUSINESS CONFIGURATION & EDITABLE PLACEHOLDERS
 * 
 * Replace placeholders with actual business details when available.
 * These settings update the entire website automatically, including
 * the header, hero, footer, contact sections, WhatsApp links, and SEO schema.
 */
export const initialBakeryConfig: BakeryConfig = {
  // Brand Identity
  brandName: "Nalamati's Bake House",
  brandTagline: 'Freshly Baked Happiness, Made With Love.',
  shortDescription: 'Discover delicious cakes, pastries and freshly baked treats crafted to make every celebration special.',
  aboutStory: `At Nalamati's Bake House, every single creation is a labor of love and time-honored artisanal baking. Rooted in traditional recipes and refined through decades of culinary passion, we prepare every pastry, artisanal loaf, and celebratory cake from scratch each morning. From slow-fermented crusts to silky Belgian chocolate ganache, we believe authentic indulgence begins with uncompromising ingredients, honest craft, and heartfelt warmth.`,

  // Contact Information
  phoneNumber: '+91 95177 57777',
  phoneNumberRaw: '+919517757777',
  whatsappNumber: '+91 95177 57777',
  whatsappNumberRaw: '919517757777', // For wa.me links (digits only, with country code)
  
  // Location (pinned from Google Maps — drives the embed, directions, footer link & schema.org)
  address: 'Ravindra Nagar, Turangi',
  cityStateZip: 'Kakinada, Andhra Pradesh 533016',
  latitude: 16.9341111585224,
  longitude: 82.22618994474891,
  googleMapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!4v1795887742597!6m8!1m7!1sdbqg63g_OhudHQSinWZfaA!2m2!1d16.9341111585224!2d82.22618994474891!3f155.7859816962059!4f11.425770598714507!5f0.7820865974627469',
  googleMapsDirectionUrl:
    'https://www.google.com/maps/dir/?api=1&destination=16.9341111585224,82.22618994474891',
  googleMapsPlaceUrl: 'https://maps.app.goo.gl/UqGKSb9EivfS1q5c6',

  // Communications
  email: 'nagarajunalamati@gmail.com',
  currencySymbol: '₹',

  // Operating Hours
  openingHours: {
    weekdays: 'Monday – Saturday: 8:00 AM – 9:00 PM',
    weekends: 'Sunday: 9:00 AM – 8:00 PM',
    holidays: 'Special Festival Hours Announced on WhatsApp',
  },

  // Social Channels — leave a platform empty to hide its icon in the footer
  socialLinks: {
    instagram: 'https://instagram.com/nalamatibakehouse',
    facebook: '',
    pinterest: '',
  },

  // SEO Metadata
  seo: {
    title: "Nalamati's Bake House | Freshly Baked Happiness, Made With Love",
    description:
      "Order handcrafted birthday cakes, wedding cakes, fresh pastries, and artisanal baked treats from Nalamati's Bake House. Delivered exclusively in Kakinada and surrounding areas with convenient WhatsApp ordering and same-day delivery.",
    keywords:
      "Nalamati's Bake House, bakery Kakinada, Turangi, artisan bakery, custom cakes, birthday cakes, wedding cakes, pastries, cupcakes, sourdough, WhatsApp bakery order",
  },
};

/**
 * Generate a prefilled WhatsApp message URL
 */
export function buildWhatsAppUrl(
  phoneRaw: string,
  message: string
): string {
  const cleanPhone = phoneRaw.replace(/[^0-9]/g, '');
  const encodedText = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

/**
 * Generate standard product inquiry WhatsApp message
 */
export function createProductOrderMessage(params: {
  bakeryName: string;
  productName: string;
  price: string;
  size?: string;
  isEggless?: boolean;
  customMessage?: string;
  deliveryDate?: string;
  customerNotes?: string;
}): string {
  let msg = `🍰 *NEW BAKERY ORDER INQUIRY*\n`;
  msg += `Hello ${params.bakeryName},\n`;
  msg += `I would like to place an order for the following item:\n\n`;
  msg += `• *Product:* ${params.productName}\n`;
  msg += `• *Price Guide:* ${params.price}\n`;
  if (params.size) {
    msg += `• *Selected Size / Pack:* ${params.size}\n`;
  }
  if (params.isEggless !== undefined) {
    msg += `• *Dietary Option:* ${params.isEggless ? 'Eggless (Vegetarian)' : 'Regular / Standard'}\n`;
  }
  if (params.customMessage) {
    msg += `• *Message on Cake:* "${params.customMessage}"\n`;
  }
  if (params.deliveryDate) {
    msg += `• *Preferred Date & Time:* ${params.deliveryDate}\n`;
  }
  if (params.customerNotes) {
    msg += `• *Additional Instructions:* ${params.customerNotes}\n`;
  }
  msg += `\nPlease confirm availability and payment details. Thank you!`;
  return msg;
}
