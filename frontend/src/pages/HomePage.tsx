import { ArrowRight, Sparkles } from 'lucide-react';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { Hero } from '../components/Hero';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { Link } from '../router/Router';
import { useBakery } from '../context/BakeryContext';
import { buildWhatsAppUrl } from '../config/bakeryConfig';

const SHORTCUTS = [
  {
    to: '/products',
    title: 'Browse the Menu',
    description:
      'Birthday cakes, pastries, cupcakes, cookies and artisan sourdough — all baked fresh in small batches every morning.',
    cta: 'View the product catalogue',
  },
  {
    to: '/gallery',
    title: 'Photo Gallery',
    description:
      'Take a look inside our bakehouse and browse recent celebration creations from our decorators.',
    cta: 'Browse the gallery',
  },
  {
    to: '/contact',
    title: 'Visit & Contact',
    description:
      'Find our boutique in Turangi, Kakinada, check opening hours, get directions or message the team directly.',
    cta: 'Plan your visit',
  },
];

export const HomePage = () => {
  const { config, setIsCustomCakeModalOpen } = useBakery();

  const whatsappUrl = buildWhatsAppUrl(
    config.whatsappNumberRaw,
    `Hello ${config.brandName}, I would like to know more about today's fresh bakes and how to place an order!`
  );

  return (
    <>
      <Hero />

      {/* Quick shortcuts to the individual pages */}
      <section className="py-14 sm:py-20 bg-[#FFF8EF] border-t border-[#EADCCB]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
              Explore The Bakery
            </div>
            <h2 className="font-serif-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#3B2118] font-bold tracking-tight">
              Everything Baked Fresh, Page by Page
            </h2>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-[#3B2118]/80 leading-relaxed">
              Choose a section to explore our menu, celebration cakes, gallery, customer reviews, or to plan your
              visit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SHORTCUTS.map((shortcut) => (
              <Link
                key={shortcut.to}
                to={shortcut.to}
                className="group bg-white rounded-3xl p-6 sm:p-7 border border-[#EADCCB] shadow-2xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left"
              >
                <div>
                  <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118] group-hover:text-[#751F2B] transition-colors mb-2">
                    {shortcut.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3B2118]/75 leading-relaxed">{shortcut.description}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#751F2B]">
                  {shortcut.cta}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WhyChooseUs />

      {/* Closing call to action */}
      <section className="py-14 sm:py-20 bg-[#FFF8EF] border-t border-[#EADCCB]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#3B2118] rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl border border-[#C89555]/30">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#C89555]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left">
              <div className="lg:col-span-8">
                <p className="text-xs font-bold uppercase tracking-wider text-[#DBA76A] mb-2">
                  Same-Day Orders Welcome
                </p>
                <h2 className="font-serif-heading text-2xl sm:text-4xl font-bold leading-tight mb-3">
                  Planning a Celebration? Let&apos;s Bake Something Memorable.
                </h2>
                <p className="text-sm sm:text-base text-[#FFF8EF]/80 max-w-2xl leading-relaxed">
                  Share your date, flavours and design inspiration — our bakers will confirm availability, portions
                  and pricing over WhatsApp.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3">
                <Link
                  to="/products"
                  className="w-full bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] py-3.5 px-6 rounded-full font-bold text-sm shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <span>Order From the Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsCustomCakeModalOpen(true)}
                  className="w-full text-[#FFF8EF]/80 hover:text-[#FFF8EF] text-xs font-semibold underline underline-offset-4 py-1"
                >
                  Or send a custom cake inquiry
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
