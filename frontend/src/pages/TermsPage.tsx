import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { Breadcrumb } from '../components/Breadcrumb';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

/**
 * Legal entity name used in the policy wording, as supplied by the business.
 * NOTE: the storefront brand is `config.brandName` — update both if they should match.
 */
const LEGAL_ENTITY = "Nalamati's Bake House";

const SECTIONS = [
  {
    icon: ShoppingBag,
    title: 'Purchasing & Pricing',
    body: 'All product rates are quoted in Indian Rupees (INR) and may be updated periodically without prior notification. Item availability is subject to seasonal changes and daily baking schedules.',
  },
  {
    icon: CheckCircle2,
    title: 'Settlements & Transactions',
    body: 'We accept transactions through UPI, QR code scanning, or other available checkout options. Purchases are officially confirmed once the payment is successfully processed and acknowledged.',
  },
  {
    icon: Truck,
    title: 'Shipping & Delivery',
    body: 'Estimated doorstep delivery windows vary based on the destination and delivery partner services. We hold no responsibility for transit delays caused by third-party courier agencies or unforeseen circumstances. Delivery charges may vary depending on your location. Please contact us directly for delivery details and applicable charges.',
  },
  {
    icon: MapPin,
    title: 'Service Area & Delivery Coverage',
    body: 'We bake and deliver exclusively in Kakinada and surrounding areas. Orders are accepted only for the localities listed at checkout, and an address outside this service area cannot be delivered. Delivery charges vary based on place and distance and are confirmed on WhatsApp before baking begins.',
  },
  {
    icon: RotateCcw,
    title: 'Returns & Cancellations',
    body: 'Given that our bakery items are freshly baked to order, cancellation requests are only accommodated before the baking process begins. Should you encounter any quality concerns with your order, please reach out to us promptly so we can make it right.',
  },
  {
    icon: ShieldCheck,
    title: 'Platform Guidelines',
    body: `You agree to use our digital platform responsibly without attempting to compromise its security or disrupt its functionality. All website design, branding, and content belong exclusively to ${LEGAL_ENTITY}.`,
  },
  {
    icon: AlertTriangle,
    title: 'Liability Restrictions',
    body: `${LEGAL_ENTITY} shall not be held liable for any indirect, incidental, or consequential damages resulting from the usage of this website or the acquisition of our baked goods.`,
  },
];

/** Refund & Cancellation policy — part of the same legal document. */
const REFUND_SECTIONS = [
  {
    icon: Clock,
    title: 'Order Cancellations',
    points: [
      'Orders cancelled more than 24 hours before the agreed delivery slot are refunded in full.',
      'Cancellations made 12 to 24 hours before delivery are refunded at 50% of the order value.',
      'Cancellations within 12 hours of the delivery slot are not eligible for a refund, because baking and decoration have already begun.',
    ],
  },
  {
    icon: CheckCircle2,
    title: 'Refund Eligibility',
    points: [
      'The item delivered does not match the confirmed flavour, size, design or inscription.',
      'The order arrives damaged, incomplete or past the agreed delivery slot.',
      'A quality issue is reported with photographs within 4 hours of delivery.',
    ],
  },
  {
    icon: AlertTriangle,
    title: 'Non-Refundable Cases',
    points: [
      'Fresh cakes, pastries, breads and desserts are perishable and cannot be returned once accepted.',
      'Custom and theme cakes, and personalised inscriptions, cannot be refunded for change of mind.',
      'Incorrect delivery details, or an unattended delivery address, are not covered.',
    ],
  },
  {
    icon: RotateCcw,
    title: 'How To Request A Refund',
    points: [
      'Message us on WhatsApp with your order name, delivery date and photographs of the issue.',
      'Our team reviews every request within one business day and confirms the outcome in writing.',
      'Approved refunds are processed to the original payment method within 5 to 7 business days.',
      'Where a replacement is preferred, we will bake and deliver it at the earliest available slot.',
    ],
  },
];

export const TermsPage = () => {
  const { config } = useBakery();

  const whatsappUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I have a question about your terms and conditions.`
  );

  return (
    <>
      <Breadcrumb current="Terms & Conditions" />
      <section className="py-8 sm:py-12 bg-[#FFF8EF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="inline-block bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
              Legal
            </span>
            <h1 className="font-serif-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#3B2118] font-bold tracking-tight">
              Terms &amp; Conditions
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#3B2118]/80 leading-relaxed">
              Please read these terms carefully before placing an order or using this website. By browsing our menu
              or buying our products, you agree to the terms outlined below.
            </p>
          </div>

          {/* Service area notice — matches the site-wide announcement bar */}
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#C89555]/40 bg-[#C89555]/10 px-4 py-3">
            <span aria-hidden="true" className="text-base leading-none mt-0.5">
              🎂
            </span>
            <p className="text-xs sm:text-sm font-semibold text-[#3B2118] leading-relaxed">
              Freshly baked &amp; delivered exclusively in Kakinada and surrounding areas.
            </p>
          </div>

          {/* In-page navigation — both policies live in this document */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <a
              href="#terms"
              className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] hover:text-[#751F2B] text-[#3B2118] text-[11px] sm:text-xs font-bold px-3.5 py-2 rounded-full transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="#refund-policy"
              className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] hover:text-[#751F2B] text-[#3B2118] text-[11px] sm:text-xs font-bold px-3.5 py-2 rounded-full transition-colors"
            >
              Refund &amp; Cancellation Policy
            </a>
          </div>

          <div id="terms" className="scroll-mt-36 space-y-4">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.title}
                  className="bg-white rounded-3xl border border-[#EADCCB] shadow-2xs p-5 sm:p-7"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h2 className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118]">
                      {section.title}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3B2118]/80 leading-relaxed">{section.body}</p>
                </div>
              );
            })}
          </div>

          {/* Refund & Cancellation Policy — same document, linked from the checkout */}
          <div id="refund-policy" className="scroll-mt-36 mt-10">
            <span className="inline-block bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
              Refunds
            </span>
            <h2 className="font-serif-heading text-xl sm:text-2xl font-bold text-[#3B2118]">
              Refund &amp; Cancellation Policy
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#3B2118]/80 leading-relaxed">
              Every order is baked to order, so the terms below explain how cancellations, refunds and replacements
              are handled.
            </p>

            <div className="mt-4 space-y-4">
              {REFUND_SECTIONS.map((section) => {
                const Icon = section.icon;
                return (
                  <div
                    key={section.title}
                    className="bg-white rounded-3xl border border-[#EADCCB] shadow-2xs p-5 sm:p-7"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118]">
                        {section.title}
                      </h3>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#3B2118]/80 leading-relaxed">
                      {section.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C89555] shrink-0 mt-1.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-[11px] text-[#3B2118]/60 italic">
              *Sample refund terms included with this website — review and replace them with your final business
              policy before going live.
            </p>
          </div>

          {/* Get in touch */}
          <div className="mt-6 bg-white rounded-3xl border border-[#EADCCB] shadow-2xs p-5 sm:p-7">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center text-[#751F2B] shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <h2 className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118]">Get in Touch</h2>
            </div>

            <p className="text-xs sm:text-sm text-[#3B2118]/80 leading-relaxed">
              For any inquiries regarding these terms and conditions, please reach out to us at{' '}
              <a
                href={`mailto:${config.email}`}
                className="font-semibold text-[#751F2B] underline underline-offset-2 hover:text-[#C89555] transition-colors"
              >
                {config.email}
              </a>{' '}
              or call{' '}
              <a
                href={`tel:${config.phoneNumberRaw}`}
                className="font-semibold text-[#751F2B] underline underline-offset-2 hover:text-[#C89555] transition-colors"
              >
                {config.phoneNumber}
              </a>
              .
            </p>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <a
                href={`mailto:${config.email}`}
                className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white px-5 py-3 rounded-full font-bold text-xs sm:text-sm transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email Us</span>
              </a>
              <a
                href={`tel:${config.phoneNumberRaw}`}
                className="inline-flex items-center justify-center gap-2 bg-[#FFF8EF] hover:bg-[#EADCCB]/60 text-[#3B2118] border border-[#EADCCB] px-5 py-3 rounded-full font-bold text-xs sm:text-sm transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C89555]" />
                <span>Call the Bakery</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-5 py-3 rounded-full font-bold text-xs sm:text-sm transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
