import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { Breadcrumb } from '../components/Breadcrumb';
import { useBakery } from '../context/BakeryContext';
import { Link, useRouter } from '../router/Router';
import type { CartItem } from '../types/bakery';
import { lineTotal as lineTotalFor } from '../utils/pricing';

export const OrderBagPage = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    config,
    setIsCustomCakeModalOpen,
  } = useBakery();
  const { navigate } = useRouter();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + lineTotalFor(item), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    navigate('/checkout');
  };

  return (
    <>
      <Breadcrumb current="Order Bag" />

      <section className="py-8 sm:py-12 bg-[#FFF8EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page header */}
          <div className="mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
              <ShoppingBag className="w-3.5 h-3.5 text-[#C89555]" />
              Your Selection
            </div>
            <h1 className="font-serif-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#3B2118] font-bold tracking-tight">
              Your Order Bag
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#3B2118]/80 leading-relaxed max-w-2xl">
              Review the treats you have selected, adjust quantities, then send the complete list to our bakers on
              WhatsApp for availability and payment confirmation.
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
                Browse the menu and tap the “+” button on any cake, pastry or loaf to add it here. You can also send us
                a custom cake idea directly.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/products"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white px-6 py-3.5 rounded-full font-bold text-sm shadow-md transition-colors"
                >
                  <span>Browse the Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsCustomCakeModalOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FFF8EF] hover:bg-[#EADCCB]/60 text-[#3B2118] border border-[#EADCCB] px-6 py-3.5 rounded-full font-semibold text-sm transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#C89555]" />
                  <span>Custom Cake Inquiry</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* LEFT COLUMN: bag items */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-semibold text-[#3B2118]/70">
                    {totalItems} item{totalItems === 1 ? '' : 's'} in your bag
                  </p>
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#751F2B] hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Add more items
                  </Link>
                </div>

                {cart.map((item, index) => (
                  <OrderBagItemRow
                    key={`${item.product.id}-${index}`}
                    item={item}
                    currencySymbol={config.currencySymbol}
                    onDecrease={() => updateQuantity(index, item.quantity - 1)}
                    onIncrease={() => updateQuantity(index, item.quantity + 1)}
                    onRemove={() => removeFromCart(index)}
                  />
                ))}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B2118] hover:text-[#751F2B] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Continue Shopping
                  </Link>
                  <button
                    onClick={clearCart}
                    className="text-xs font-semibold text-[#3B2118]/50 hover:text-red-600 transition-colors"
                  >
                    Clear all items
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: order summary */}
              <aside className="lg:col-span-4">
                <div className="lg:sticky lg:top-36 bg-white rounded-3xl border border-[#EADCCB] shadow-xs p-5 sm:p-6">
                  <h2 className="font-serif-heading text-xl font-bold text-[#3B2118] mb-4">Order Summary</h2>

                  <dl className="space-y-2.5 text-sm">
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

                  <div className="mt-5 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCheckout}
                      className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 px-5 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px]"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>Proceed to Checkout</span>
                    </button>

                    <Link
                      to="/products"
                      className="w-full bg-[#FFF8EF] hover:bg-[#EADCCB]/60 text-[#3B2118] border border-[#EADCCB] py-3.5 px-5 rounded-full font-bold text-sm transition-colors flex items-center justify-center gap-2 min-h-[48px]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Continue Shopping</span>
                    </Link>
                  </div>

                  <p className="mt-3 text-[11px] text-[#3B2118]/60 text-center leading-relaxed">
                    Next step: add your delivery details on the checkout page. No payment is taken on this website.
                  </p>

                  <ul className="mt-5 pt-4 border-t border-[#EADCCB]/70 space-y-2 text-[11px] text-[#3B2118]/70">
                    <li className="flex items-start gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>Final pricing and availability are confirmed by our team before baking begins.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Truck className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>Same-day delivery and pickup slots are subject to daily availability.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>
                        We deliver exclusively in Kakinada and surrounding areas — delivery charges
                        vary based on place and distance and are confirmed on WhatsApp.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#C89555] shrink-0 mt-0.5" />
                      <span>Your size, eggless and cake inscription choices are included in the message.</span>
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

interface OrderBagItemRowProps {
  item: CartItem;
  currencySymbol: string;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}

/** A single bag line: thumbnail, chosen options, quantity stepper and line total. */
const OrderBagItemRow = ({
  item,
  currencySymbol,
  onDecrease,
  onIncrease,
  onRemove,
}: OrderBagItemRowProps) => {
  const lineTotal = lineTotalFor(item);

  return (
    <article className="bg-white rounded-3xl border border-[#EADCCB] shadow-2xs p-4 sm:p-5">
      <div className="flex gap-4">
        <img
          src={item.product.image}
          alt={item.product.name}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border border-[#EADCCB]"
          loading="lazy"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C89555]">
                {item.product.category}
              </span>
              <h2 className="font-serif-heading text-base sm:text-lg font-bold text-[#3B2118] leading-snug truncate">
                {item.product.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="p-2 rounded-full text-[#3B2118]/40 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              aria-label={`Remove ${item.product.name} from bag`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Chosen size / dietary / inscription */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {item.selectedSize && (
              <span className="text-[10px] sm:text-[11px] font-semibold bg-[#EADCCB]/50 text-[#3B2118] px-2 py-0.5 rounded-full">
                {item.selectedSize}
              </span>
            )}
            {item.isEggless && (
              <span className="text-[10px] sm:text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                🌱 Eggless
              </span>
            )}
            {item.customMessage && (
              <span className="text-[10px] sm:text-[11px] font-semibold bg-[#FFF8EF] text-[#751F2B] border border-[#EADCCB] px-2 py-0.5 rounded-full italic">
                “{item.customMessage}”
              </span>
            )}
          </div>

          {/* Quantity + line total */}
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-[#FFF8EF] border border-[#EADCCB] rounded-full p-1">
                <button
                  type="button"
                  onClick={onDecrease}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#3B2118] hover:bg-[#EADCCB]/60 transition-colors"
                  aria-label={`Decrease quantity of ${item.product.name}`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-6 text-center text-xs font-bold text-[#3B2118]">{item.quantity}</span>
                <button
                  type="button"
                  onClick={onIncrease}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#3B2118] hover:bg-[#EADCCB]/60 transition-colors"
                  aria-label={`Increase quantity of ${item.product.name}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-[11px] text-[#3B2118]/60 font-medium">
                {currencySymbol}
                {(item.unitPrice ?? item.product.price).toLocaleString('en-IN')} each
              </span>
            </div>

            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-[#3B2118]/50">Line total</p>
              <p className="font-serif-heading text-lg font-bold text-[#3B2118]">
                {currencySymbol}
                {lineTotal.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
