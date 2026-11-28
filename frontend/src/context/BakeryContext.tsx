import React, { createContext, useContext, useState, useEffect } from 'react';
import type { BakeryConfig, ProductItem, CartItem, GalleryItem, CheckoutDetails } from '../types/bakery';
import { initialBakeryConfig, buildWhatsAppUrl } from '../config/bakeryConfig';

interface BakeryContextType {
  config: BakeryConfig;

  // Theme Mode (Warm Cream vs Dark Chocolate)
  themeMode: 'cream' | 'chocolate';
  toggleThemeMode: () => void;

  // Modals & Drawers
  activeOrderProduct: ProductItem | null;
  /** Size / egg preference picked on the product card, used to pre-fill the order modal. */
  activeOrderOptions: { size?: string; isEggless?: boolean } | null;
  openOrderModal: (product: ProductItem, options?: { size?: string; isEggless?: boolean }) => void;
  closeOrderModal: () => void;

  isCustomCakeModalOpen: boolean;
  setIsCustomCakeModalOpen: (open: boolean) => void;
  /** Design notes pre-filled into the custom cake form (e.g. a gallery design the customer liked). */
  customOrderNote: string;
  /** Opens the custom cake order form, optionally seeded with a note. */
  openCustomOrder: (note?: string) => void;

  lightboxItem: GalleryItem | null;
  openLightbox: (item: GalleryItem) => void;
  closeLightbox: () => void;

  // Cart / Bag functionality
  cart: CartItem[];
  addToCart: (product: ProductItem, selectedSize?: string, isEggless?: boolean, customMessage?: string, unitPrice?: number) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  clearCart: () => void;
  checkoutWhatsApp: (details?: CheckoutDetails) => void;

  // Toast notifications
  toast: string | null;
  showToast: (msg: string) => void;
}

const BakeryContext = createContext<BakeryContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'honey_bengalore_order_cart_v1';

export const BakeryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Business details live in `src/config/bakeryConfig.ts`. Edit that file to change the
  // brand name, phone, address, email, opening hours, socials or SEO metadata.
  const config = initialBakeryConfig;

  const [themeMode, setThemeMode] = useState<'cream' | 'chocolate'>(() => {
    try {
      const savedTheme = localStorage.getItem('bakery_theme_mode');
      if (savedTheme === 'chocolate' || savedTheme === 'cream') {
        return savedTheme;
      }
    } catch (e) {
      console.warn(e);
    }
    return 'cream';
  });

  const toggleThemeMode = () => {
    setThemeMode((prev) => {
      const next = prev === 'cream' ? 'chocolate' : 'cream';
      try {
        localStorage.setItem('bakery_theme_mode', next);
      } catch (e) {
        console.error(e);
      }
      showToast(next === 'chocolate' ? 'Switched to Dark Chocolate Theme 🍫' : 'Switched to Warm Cream Theme 🧁');
      return next;
    });
  };

  useEffect(() => {
    if (themeMode === 'chocolate') {
      document.documentElement.classList.add('theme-chocolate');
      document.body.style.backgroundColor = '#26140D';
      document.body.style.color = '#FFF8EF';
    } else {
      document.documentElement.classList.remove('theme-chocolate');
      document.body.style.backgroundColor = '#FFF8EF';
      document.body.style.color = '#3B2118';
    }
  }, [themeMode]);

  const [activeOrderProduct, setActiveOrderProduct] = useState<ProductItem | null>(null);
  const [activeOrderOptions, setActiveOrderOptions] = useState<{
    size?: string;
    isEggless?: boolean;
  } | null>(null);
  const [isCustomCakeModalOpen, setIsCustomCakeModalOpen] = useState(false);
  const [customOrderNote, setCustomOrderNote] = useState('');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          // Normalize any stale currency symbols in cached product items
          return parsed.map((item: CartItem) => {
            if (item.product && item.product.priceDisplay && item.product.priceDisplay.includes('$')) {
              item.product.priceDisplay = item.product.priceDisplay.replace(/\$/g, '₹');
            }
            return item;
          });
        }
      }
    } catch (e) {
      console.warn('Could not read saved order list from localStorage', e);
    }
    return [];
  });

  // Persist order list to localStorage across browser refreshes
  useEffect(() => {
    try {
      if (cart.length === 0) {
        localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      }
    } catch (e) {
      console.warn('Could not persist order list to localStorage', e);
    }
  }, [cart]);

  const [toast, setToast] = useState<string | null>(null);

  const openOrderModal = (
    product: ProductItem,
    options?: { size?: string; isEggless?: boolean }
  ) => {
    setActiveOrderProduct(product);
    setActiveOrderOptions(options ?? null);
  };

  const closeOrderModal = () => {
    setActiveOrderProduct(null);
    setActiveOrderOptions(null);
  };

  const openLightbox = (item: GalleryItem) => {
    setLightboxItem(item);
  };

  const closeLightbox = () => {
    setLightboxItem(null);
  };

  /**
   * Opens the custom cake order form. Pass a note (e.g. a gallery design the customer liked)
   * and it is pre-filled into the "Theme, Color Scheme & Design Ideas" field.
   */
  const openCustomOrder = (note = '') => {
    setCustomOrderNote(note);
    setIsCustomCakeModalOpen(true);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Cart operations
  const addToCart = (product: ProductItem, selectedSize?: string, isEggless = false, customMessage = '', unitPrice?: number) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(
        item => item.product.id === product.id &&
                item.selectedSize === selectedSize &&
                item.isEggless === isEggless &&
                item.customMessage === customMessage
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += 1;
        return next;
      }
      return [...prev, { product, quantity: 1, selectedSize, isEggless, customMessage, unitPrice }];
    });
    showToast(`Added "${product.name}" to your order list!`);
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
    showToast('Item removed from order list.');
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(index);
      return;
    }
    setCart(prev => {
      const next = [...prev];
      next[index].quantity = quantity;
      return next;
    });
  };

  const clearCart = () => {
    setCart([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (_) {}
    showToast('Order list cleared.');
  };

  const checkoutWhatsApp = (details?: CheckoutDetails) => {
    if (cart.length === 0) return;

    let msg = `🍰 *ORDER FROM WEBSITE - ${config.brandName.toUpperCase()}*\n`;
    msg += `Hello! I would like to place an order for the following items:\n\n`;

    // Customer & delivery block (only present when checkout was completed)
    if (details) {
      msg += `*CUSTOMER DETAILS*\n`;
      msg += `• Name: ${details.customerName}\n`;
      if (details.email) msg += `• Email: ${details.email}\n`;
      msg += `• Mobile: ${details.mobile}\n\n`;

      msg += `*DELIVERY ADDRESS*\n`;
      msg += `${details.addressLine}\n`;
      msg += `${details.locality} - ${details.pincode}\n\n`;
    }

    let total = 0;
    cart.forEach((item, idx) => {
      const unit = item.unitPrice ?? item.product.price;
      const itemTotal = unit * item.quantity;
      total += itemTotal;
      msg += `${idx + 1}. *${item.product.name}* (x${item.quantity})\n`;
      if (item.selectedSize) msg += `   Size/Unit: ${item.selectedSize}\n`;
      msg += `   Unit Price: ${config.currencySymbol}${unit.toLocaleString('en-IN')}\n`;
      if (item.isEggless) msg += `   Preference: Eggless (Vegetarian)\n`;
      if (item.customMessage) msg += `   Message on Cake: "${item.customMessage}"\n`;
      msg += `   Subtotal: ${config.currencySymbol}${itemTotal.toLocaleString('en-IN')}\n\n`;
    });

    msg += `*Estimated Total:* ~${config.currencySymbol}${total.toLocaleString('en-IN')} *(Excluding delivery charges)*\n`;
    msg += `*Delivery Charges:* Please contact us directly for delivery charges — charges vary depending on the place and distance.\n\n`;
    if (details) msg += `I agree to the Refund Policy.\n\n`;
    msg += `Please let me know about availability, delivery charges, confirmation, and payment options. Thank you!`;

    const url = buildWhatsAppUrl(config.whatsappNumberRaw, msg);
    window.open(url, '_blank');
  };

  // Keep the schema.org structured data in sync with the live brand configuration.
  useEffect(() => {
    const schemaElem = document.getElementById('bakery-schema');
    if (schemaElem) {
      try {
        // Split the "City, State Pincode" string into schema.org address parts.
        const postalCode = config.cityStateZip.match(/\d{5,6}/)?.[0];
        const cityState = postalCode
          ? config.cityStateZip.replace(postalCode, '').trim().replace(/,$/, '').trim()
          : config.cityStateZip;

        const schema = {
          "@context": "https://schema.org",
          "@type": "Bakery",
          "name": config.brandName,
          "telephone": config.phoneNumber,
          "email": config.email,
          "address": {
            "@type": "PostalAddress",
            "streetAddress": config.address,
            "addressLocality": cityState,
            ...(postalCode ? { "postalCode": postalCode } : {}),
            "addressCountry": "IN",
          },
          // Exact map pin — keeps search engines' location data in sync with the map embed.
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": config.latitude,
            "longitude": config.longitude,
          },
          "hasMap": config.googleMapsPlaceUrl,
          ...(config.socialLinks.instagram ? { "sameAs": [config.socialLinks.instagram] } : {}),
          "openingHours": [
            config.openingHours.weekdays,
            config.openingHours.weekends
          ]
        };
        schemaElem.textContent = JSON.stringify(schema, null, 2);
      } catch (e) {
        console.error(e);
      }
    }
  }, [config]);

  return (
    <BakeryContext.Provider
      value={{
        config,
        themeMode,
        toggleThemeMode,
        activeOrderProduct,
        activeOrderOptions,
        openOrderModal,
        closeOrderModal,
        isCustomCakeModalOpen,
        setIsCustomCakeModalOpen,
        customOrderNote,
        openCustomOrder,
        lightboxItem,
        openLightbox,
        closeLightbox,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        checkoutWhatsApp,
        toast,
        showToast,
      }}
    >
      {children}
    </BakeryContext.Provider>
  );
};

export const useBakery = () => {
  const context = useContext(BakeryContext);
  if (!context) {
    throw new Error('useBakery must be used within a BakeryProvider');
  }
  return context;
};
