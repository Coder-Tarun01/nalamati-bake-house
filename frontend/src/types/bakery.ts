export type ProductCategory = 'Cool Cakes' | 'Normal Cakes';

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  description: string;
  /** 500g (half kg) price — the base price. */
  price: number;
  /** 1kg price. Always set from the admin panel for new cakes. */
  priceFull?: number;
  priceDisplay?: string; // e.g. "₹300"
  unit?: string; // e.g. "500g / 1kg"
  image: string;
  isBestSeller?: boolean;
  /** Eggless option offered. Never true for chocolate cakes. */
  isEgglessAvailable?: boolean;
  /** Extra charged for eggless, per size. */
  egglessSurcharge?: number;
  egglessSurchargeFull?: number;
  isChefsSpecial?: boolean;
  flavors?: string[];
  sizes?: string[]; // e.g. ["500g", "1kg"]
  preparationTime?: string; // e.g. "2 hours" or "24 hours advance"
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Birthday Cakes' | 'Chocolate Cakes' | 'Pastries' | 'Bakery Items' | 'Custom Cake Designs' | 'Storefront';
  image: string;
  description: string;
  tags: string[];
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  location: string;
  occasion: string;
  rating: number;
  review: string;
  date: string;
  avatar?: string;
  isVerified?: boolean;
}

export interface BakeryConfig {
  brandName: string;
  brandTagline: string;
  shortDescription: string;
  aboutStory: string;
  phoneNumber: string;
  phoneNumberRaw: string;
  whatsappNumber: string;
  whatsappNumberRaw: string;
  /** Street address line, e.g. "Ravindra Nagar, Turangi". */
  address: string;
  cityStateZip: string;
  /** Exact map pin — used for directions, the embedded map and schema.org `geo`. */
  latitude: number;
  longitude: number;
  googleMapsEmbedUrl: string;
  googleMapsDirectionUrl: string;
  /** Shareable Google Maps place link (footer address, "view on maps"). */
  googleMapsPlaceUrl: string;
  email: string;
  currencySymbol: string;
  openingHours: {
    weekdays: string;
    weekends: string;
    holidays: string;
  };
  socialLinks: {
    instagram: string;
    facebook: string;
    pinterest: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
  selectedSize?: string;
  isEggless: boolean;
  customMessage?: string;
  /** Price per unit including the size price and any eggless surcharge. */
  unitPrice?: number;
}

export interface CustomCakeInquiry {
  occasion: string;
  flavor: string;
  tierOrServings: string;
  isEggless: boolean;
  customMessage: string;
  deliveryDate: string;
  customerName: string;
  customerPhone: string;
  additionalNotes: string;
}

/** Delivery details collected on the checkout page. */
export interface CheckoutDetails {
  customerName: string;
  email: string;
  /** Door number, street and landmark — free text typed by the customer. */
  addressLine: string;
  /** Locality of the service area picked from the searchable dropdown. */
  locality: string;
  /** Pincode of that service area, as stored by the admin. */
  pincode: string;
  mobile: string;
}

