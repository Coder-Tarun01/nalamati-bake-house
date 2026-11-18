export type ProductCategory =
  | 'Birthday Cakes'
  | 'Wedding Cakes'
  | 'Custom Cakes'
  | 'Pastries'
  | 'Cupcakes'
  | 'Cookies'
  | 'Biscuits'
  | 'Desserts'
  | 'Other Bakery Specials';

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  priceDisplay?: string; // e.g. "₹850" or "From ₹750"
  unit?: string; // e.g. "per kg", "box of 6", "per slice"
  image: string;
  isBestSeller?: boolean;
  isEgglessAvailable?: boolean;
  isChefsSpecial?: boolean;
  flavors?: string[];
  sizes?: string[]; // e.g. ["500g", "1kg", "2kg"]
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
  address: string;
  cityStateZip: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionUrl: string;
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
  houseNumber: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
  mobile: string;
}

