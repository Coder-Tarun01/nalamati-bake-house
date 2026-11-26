import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Crosshair, MapPin, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { Breadcrumb } from '../components/Breadcrumb';
import { useBakery } from '../context/BakeryContext';
import { Link } from '../router/Router';
import type { CheckoutDetails } from '../types/bakery';
import { buildWhatsAppUrl } from '../config/bakeryConfig';
import { api, type Serviceability } from '../admin/api';

const inputClass = (hasError?: string) =>
  `w-full bg-[#FFF8EF]/50 border rounded-xl px-4 py-3 text-base sm:text-sm text-[#3B2118] placeholder:text-[#3B2118]/40 focus:outline-none focus:ring-2 transition-all ${
    hasError ? 'border-red-500 focus:ring-red-200' : 'border-[#EADCCB] focus:border-[#C89555] focus:ring-[#C89555]/20'
  }`;

interface CheckoutFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}

const CheckoutField = ({ label, htmlFor, error, children }: CheckoutFieldProps) => (
  <div>
    <label
      htmlFor={htmlFor}
      className="block text-xs font-bold text-[#3B2118] uppercase tracking-wider mb-1.5"
    >
      {label}
    </label>
    {children}
    {error && (
      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
        <AlertCircle className="w-3 h-3" />
        {error}
      </p>
    )}
  </div>
);

export const CheckoutPage = () => {
  const { cart, config, checkoutWhatsApp, showToast } = useBakery();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    houseNumber: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    mobile: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [areaQuery, setAreaQuery] = useState('');
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<Serviceability | null>(null);
  const [availabilityError, setAvailabilityError] = useState('');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!formData.name.trim()) errs.name = 'Please enter your name.';
    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.city.trim()) errs.city = 'Please enter your city.';
    if (!formData.state.trim()) errs.state = 'Please enter your state.';
    if (!formData.pincode.trim()) {
      errs.pincode = 'Please enter your pincode.';
    } else if (!/^\d{4,8}$/.test(formData.pincode.trim())) {
      errs.pincode = 'Pincode must be 4 to 8 digits.';
    }

    const mobileDigits = formData.mobile.replace(/[^0-9]/g, '');
    if (!formData.mobile.trim()) {
      errs.mobile = 'Please enter your mobile number.';
    } else if (mobileDigits.length < 10 || mobileDigits.length > 15) {
      errs.mobile = 'Please enter a valid mobile number (10 to 15 digits).';
    }

    if (!agreed) errs.agreed = 'Please agree to the Refund Policy to place your order.';

    return errs;
  };

  const addressSummary = [
    formData.houseNumber,
    formData.landmark,
    formData.city,
    formData.pincode,
    formData.state,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');

  const runAvailabilityCheck = async (latitude: number, longitude: number) => {
    setChecking(true);
    setAvailabilityError('');
    try {
      setAvailability(await api.checkServiceability(latitude, longitude));
    } catch (err) {
      setAvailability(null);
      setAvailabilityError(
        err instanceof Error ? err.message : 'We could not check this address right now. Please try again.'
      );
    } finally {
      setChecking(false);
    }
  };

  const handleCheckAddress = async (event?: React.FormEvent) => {
    event?.preventDefault();

    const query = (areaQuery.trim() || addressSummary).trim();
    if (query.length < 3) {
      setAvailability(null);
      setAvailabilityError('Type your area, city or pincode first.');
      return;
    }

    setChecking(true);
    setAvailability(null);
    setAvailabilityError('');

    try {
      const places = await api.geocode(query);
      if (places.length === 0) {
        setChecking(false);
        setAvailabilityError(
          `We could not find "${query}". Try the area and city together, for example "Kakinada 533016".`
        );
        return;
      }
      await runAvailabilityCheck(places[0].latitude, places[0].longitude);
    } catch (err) {
      setChecking(false);
      setAvailabilityError(
        err instanceof Error ? err.message : 'Address lookup failed. Please check your connection and try again.'
      );
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setAvailabilityError('This browser cannot share your location. Please type your address instead.');
      return;
    }

    setChecking(true);
    setAvailabilityError('');
    navigator.geolocation.getCurrentPosition(
      (position) => void runAvailabilityCheck(position.coords.latitude, position.coords.longitude),
      () => {
        setChecking(false);
        setAvailabilityError('Location permission was blocked. Please type your address instead.');
      },
      { timeout: 10000 }
    );
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      showToast('Your order bag is empty. Add a few treats first.');
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('Please complete the highlighted fields to place your order.');
      return;
    }
    setErrors({});

    if (availability && !availability.serviceable) {
      showToast('This address is outside our delivery area. Message us on WhatsApp and we will try to help.');
      return;
    }

    const details: CheckoutDetails = {
      customerName: formData.name.trim(),
      email: formData.email.trim(),
      houseNumber: formData.houseNumber.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      landmark: formData.landmark.trim(),
      mobile: formData.mobile.trim(),
    };

    checkoutWhatsApp(details);
    showToast('Opening WhatsApp with your order and delivery details...');
  };

  return (
    <>
      <Breadcrumb current="Checkout" />

      <section className="py-8 sm:py-12 bg-[#FFF8EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C89555]" />
              Secure Checkout
            </div>
            <h1 className="font-serif-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#3B2118] font-bold tracking-tight">
              Checkout
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#3B2118]/80 leading-relaxed max-w-2xl">
              Enter the delivery details below. Your order is sent straight to our bakery on WhatsApp so we can
              confirm the slot, pricing and payment with you personally.
            </p>
          </div>

          {cart.length === 0 ? (
            /* EMPTY BAG */
            <div className="bg-white rounded-3xl border border-[#EADCCB] shadow-2xs px-6 py-14 sm:py-20 text-center max-w-2xl mx-auto">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#EADCCB]/40 text-[#3B2118]/40 flex items-center justify-center mx-auto mb-5">
                <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>
              <h2 className="font-serif-heading text-xl sm:text-2xl font-bold text-[#3B2118] mb-2">
                Your order bag is empty
              </h2>
              <p className="text-sm text-[#3B2118]/70 leading-relaxed max-w-md mx-auto mb-7">
                Add a cake, pastry or loaf to your bag before proceeding to checkout.
              </p>
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white px-6 py-3.5 rounded-full font-bold text-sm shadow-md transition-colors"
              >
                <span>Browse the Menu</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* LEFT COLUMN: checkout form */}
              <form
                onSubmit={handlePlaceOrder}
                noValidate
                className="lg:col-span-7 bg-white rounded-3xl border border-[#EADCCB] shadow-xl p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-3 mb-6">
                  <h2 className="font-serif-heading text-xl sm:text-2xl font-bold text-[#3B2118]">
                    Delivery Details
                  </h2>
                  <span className="text-[11px] font-semibold text-[#3B2118]/50">* required field</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CheckoutField label="Name *" htmlFor="checkout-name" error={errors.name}>
                    <input
                      id="checkout-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Enter your name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      className={inputClass(errors.name)}
                    />
                  </CheckoutField>

                  <CheckoutField label="Email (Optional)" htmlFor="checkout-email" error={errors.email}>
                    <input
                      id="checkout-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="Enter your email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      className={inputClass(errors.email)}
                    />
                  </CheckoutField>

                  <CheckoutField label="H.No" htmlFor="checkout-house" error={errors.houseNumber}>
                    <input
                      id="checkout-house"
                      type="text"
                      value={formData.houseNumber}
                      onChange={(e) => updateField('houseNumber', e.target.value)}
                      placeholder="Enter house number"
                      autoComplete="address-line1"
                      className={inputClass(errors.houseNumber)}
                    />
                  </CheckoutField>

                  <CheckoutField label="City *" htmlFor="checkout-city" error={errors.city}>
                    <input
                      id="checkout-city"
                      type="text"
                      value={formData.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Enter city"
                      autoComplete="address-level2"
                      aria-invalid={Boolean(errors.city)}
                      className={inputClass(errors.city)}
                    />
                  </CheckoutField>

                  <CheckoutField label="State *" htmlFor="checkout-state" error={errors.state}>
                    <input
                      id="checkout-state"
                      type="text"
                      value={formData.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      placeholder="Enter state"
                      autoComplete="address-level1"
                      aria-invalid={Boolean(errors.state)}
                      className={inputClass(errors.state)}
                    />
                  </CheckoutField>

                  <CheckoutField label="Pincode *" htmlFor="checkout-pincode" error={errors.pincode}>
                    <input
                      id="checkout-pincode"
                      type="text"
                      inputMode="numeric"
                      value={formData.pincode}
                      onChange={(e) => updateField('pincode', e.target.value)}
                      placeholder="Enter pincode"
                      autoComplete="postal-code"
                      aria-invalid={Boolean(errors.pincode)}
                      className={inputClass(errors.pincode)}
                    />
                  </CheckoutField>

                  <CheckoutField label="Landmark" htmlFor="checkout-landmark" error={errors.landmark}>
                    <input
                      id="checkout-landmark"
                      type="text"
                      value={formData.landmark}
                      onChange={(e) => updateField('landmark', e.target.value)}
                      placeholder="Enter landmark"
                      className={inputClass(errors.landmark)}
                    />
                  </CheckoutField>

                  <CheckoutField label="Mob Number *" htmlFor="checkout-mobile" error={errors.mobile}>
                    <input
                      id="checkout-mobile"
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) => updateField('mobile', e.target.value)}
                      placeholder="Enter your mobile number"
                      autoComplete="tel"
                      aria-invalid={Boolean(errors.mobile)}
                      className={inputClass(errors.mobile)}
                    />
                  </CheckoutField>
                </div>

                <div className="mt-6 rounded-2xl border border-[#C89555]/40 bg-[#C89555]/10 p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 font-serif-heading text-base sm:text-lg font-bold text-[#3B2118]">
                    <MapPin className="w-4 h-4 text-[#C89555] shrink-0" />
                    Is your address in our delivery area?
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs text-[#3B2118]/70 leading-relaxed">
                    We deliver around Kakinada. Check your area here before placing the order — it takes a second.
                  </p>

                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <input
                      id="checkout-area"
                      type="text"
                      value={areaQuery}
                      onChange={(event) => setAreaQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          void handleCheckAddress();
                        }
                      }}
                      placeholder={addressSummary ? `e.g. ${addressSummary}` : 'e.g. Kakinada 533016'}
                      aria-label="Delivery area to check"
                      className={inputClass()}
                    />
                    <button
                      type="button"
                      onClick={() => void handleCheckAddress()}
                      disabled={checking}
                      className="shrink-0 inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white px-5 py-3 rounded-xl font-bold text-xs transition-colors"
                    >
                      {checking ? 'Checking...' : 'Check availability'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={checking}
                    className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#751F2B] hover:underline disabled:opacity-60"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    Use my current location
                  </button>

                  {availability && (
                    <div
                      className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 ${
                        availability.serviceable
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      {availability.serviceable ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div className="text-[11px] sm:text-xs leading-relaxed">
                        <p className="font-bold">
                          {availability.serviceable
                            ? 'Yes, we deliver to this address!'
                            : 'Sorry, this address is outside our delivery area.'}
                        </p>
                        <p>{availability.message}</p>
                        {!availability.serviceable && (
                          <a
                            href={buildWhatsAppUrl(
                              config.whatsappNumberRaw,
                              `Hello ${config.brandName}, my delivery address (${areaQuery.trim() || addressSummary}) is outside your delivery area. Can you still deliver to me?`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 font-bold underline hover:no-underline"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            Chat with us on WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {availabilityError !== '' && (
                    <p className="mt-3 text-[11px] sm:text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
                      {availabilityError}
                    </p>
                  )}
                </div>

                <div className="mt-6 pt-5 border-t border-[#EADCCB]/70">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => {
                        setAgreed(e.target.checked);
                        if (errors.agreed) {
                          setErrors((prev) => {
                            const next = { ...prev };
                            delete next.agreed;
                            return next;
                          });
                        }
                      }}
                      aria-invalid={Boolean(errors.agreed)}
                      className="mt-0.5 w-4 h-4 shrink-0 accent-[#751F2B] cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm text-[#3B2118]/85 leading-relaxed">
                      I agree to the{' '}
                      <Link
                        to="/terms#refund-policy"
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold text-[#751F2B] underline hover:no-underline"
                      >
                        Refund Policy
                      </Link>
                    </span>
                  </label>

                  {errors.agreed && (
                    <p className="text-[11px] text-red-600 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.agreed}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={availability !== null && !availability.serviceable}
                    className="mt-5 w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-4 px-6 rounded-full font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[52px] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#25D366] disabled:hover:shadow-md"
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                    <span>Place Order</span>
                  </button>

                  {availability !== null && !availability.serviceable && (
                    <p className="text-[11px] text-red-600 font-semibold text-center mt-2.5 leading-relaxed">
                      Ordering is paused for this address — message us on WhatsApp above and we will try to arrange a
                      delivery.
                    </p>
                  )}

                  <p className="text-[11px] text-[#3B2118]/60 text-center mt-2.5 leading-relaxed">
                    Opens WhatsApp with your order and delivery details. Payment is settled after our team confirms
                    your order.
                  </p>

                  <Link
                    to="/order-bag"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#3B2118] hover:text-[#751F2B] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Order Bag
                  </Link>
                </div>
              </form>

              {/* RIGHT COLUMN: order summary */}
              <aside className="lg:col-span-5">
                <div className="lg:sticky lg:top-36 bg-white rounded-3xl border border-[#EADCCB] shadow-xs p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Order Summary</h2>
                    <Link to="/order-bag" className="text-[11px] font-bold text-[#751F2B] hover:underline">
                      Edit bag
                    </Link>
                  </div>

                  <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {cart.map((item, index) => (
                      <li key={`${item.product.id}-${index}`} className="flex items-center gap-3">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-14 h-14 rounded-xl object-cover border border-[#EADCCB] shrink-0"
                          loading="lazy"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#3B2118] truncate">{item.product.name}</p>
                          <p className="text-[10px] text-[#3B2118]/60 truncate">
                            {item.quantity} × {config.currencySymbol}
                            {item.product.price.toLocaleString('en-IN')}
                            {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                            {item.isEggless ? ' · Eggless' : ''}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#3B2118] whitespace-nowrap">
                          {config.currencySymbol}
                          {(item.product.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-4 pt-4 border-t border-[#EADCCB]/70 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[#3B2118]/70">Items</dt>
                      <dd className="font-semibold text-[#3B2118]">{totalItems}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[#3B2118]/70">Subtotal</dt>
                      <dd className="font-semibold text-[#3B2118]">
                        {config.currencySymbol}
                        {subtotal.toLocaleString('en-IN')}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[#3B2118]/70">Delivery</dt>
                      <dd className="font-semibold text-[#3B2118] text-right">Varies by location</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[#3B2118]/70">Taxes</dt>
                      <dd className="font-semibold text-[#3B2118] text-right">Included in quote</dd>
                    </div>
                  </dl>

                  <div className="mt-4 pt-4 border-t border-[#EADCCB]/70 flex items-end justify-between gap-3">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#3B2118]/60">
                      Estimated Total
                    </span>
                    <span className="font-serif-heading text-2xl font-bold text-[#3B2118]">
                      {config.currencySymbol}
                      {subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <ul className="mt-5 pt-4 border-t border-[#EADCCB]/70 space-y-2 text-[11px] text-[#3B2118]/70">
                    <li className="flex items-start gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>No payment is taken on this website — everything is confirmed by our team first.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Truck className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>Delivery slots and charges depend on your pincode and are confirmed on WhatsApp.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>You will receive a written order confirmation on WhatsApp before we begin baking.</span>
                    </li>
                  </ul>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
