import React, { useState, useMemo, useEffect } from 'react';
import { Search, Sparkles, Plus, Check, Filter, ChevronDown } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { CustomOrderButton } from './CustomOrderButton';
import type { ProductItem } from '../types/bakery';
import { useBakery } from '../context/BakeryContext';
import { useCatalog } from '../admin/useCatalog';
import { SIZE_HALF_KG, SIZE_ONE_KG, egglessSurchargeFor, isChocolateProduct, unitPriceFor } from '../utils/pricing';

export const Products: React.FC = () => {
  const { config, openOrderModal, addToCart } = useBakery();
  const { products, categories, loaded, source } = useCatalog();
  const CATEGORIES = useMemo(() => ['All', ...categories], [categories]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEgglessOnly, setFilterEgglessOnly] = useState(false);
  const [filterBestSellersOnly, setFilterBestSellersOnly] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Reset expansion when user switches filter or search
  useEffect(() => {
    setIsExpanded(false);
  }, [selectedCategory, searchQuery, filterEgglessOnly, filterBestSellersOnly]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesEggless = !filterEgglessOnly || item.isEgglessAvailable;
      const matchesBestSeller = !filterBestSellersOnly || item.isBestSeller;

      return matchesCategory && matchesSearch && matchesEggless && matchesBestSeller;
    });
  }, [products, selectedCategory, searchQuery, filterEgglessOnly, filterBestSellersOnly]);

  // When more than 6 cards exist, paginate to 6 until user clicks 'View More'
  const visibleProducts = useMemo(() => {
    if (isExpanded || filteredProducts.length <= 6) {
      return filteredProducts;
    }
    return filteredProducts.slice(0, 6);
  }, [filteredProducts, isExpanded]);

  return (
    <section id="products" className="py-14 sm:py-20 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-3 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
            Handcrafted Menu
          </div>
          <h2 className="font-serif-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#3B2118] font-bold tracking-tight">
            Our Cake Menu
          </h2>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-[#3B2118]/80 leading-relaxed font-normal">
            Cool Cakes and Normal Cakes, baked fresh to order. Every cake comes in <strong>500g</strong> or{' '}
            <strong>1kg</strong> — 2 kg and above is a custom order quoted on WhatsApp.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#EADCCB]/40 border border-[#EADCCB] px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-[#751F2B]">
            <span aria-hidden="true">🎂</span>
            Freshly baked &amp; delivered exclusively in Kakinada and surrounding areas.
          </p>

          {/* Custom order call-to-action — the 2 kg+ / bespoke flow */}
          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-[#C89555]/40 bg-[#C89555]/10 px-4 py-3 text-left">
            <p className="text-[11px] sm:text-xs text-[#3B2118]/80 leading-relaxed">
              Need <strong>2 kg or more</strong>, a themed design or a custom flavour? Tell us your
              requirements — we quote it personally on WhatsApp.
            </p>
            <CustomOrderButton label="Custom Order" size="sm" className="shrink-0" />
          </div>
        </div>

        {/* Controls: Search and Dietary Toggles */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6 sm:mb-8">
          {/* Search Box (16px text-base on mobile prevents iOS auto-zoom) */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#3B2118]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cakes, croissants, cookies..."
              className="w-full bg-white border border-[#EADCCB] rounded-full pl-10 pr-12 py-2.5 text-base sm:text-sm text-[#3B2118] placeholder-[#3B2118]/40 focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20 shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#3B2118]/60 hover:text-[#3B2118]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Filter Badges */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-[#3B2118]/70 font-semibold flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5 text-[#C89555]" />
              Filter by:
            </span>

            <button
              onClick={() => setFilterEgglessOnly(!filterEgglessOnly)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border min-h-[36px] ${
                filterEgglessOnly
                  ? 'bg-[#1b5e20] text-white border-[#1b5e20] shadow-xs'
                  : 'bg-white text-[#3B2118]/80 border-[#EADCCB] hover:border-[#1b5e20]'
              }`}
            >
              🌱 Eggless Available
            </button>

            <button
              onClick={() => setFilterBestSellersOnly(!filterBestSellersOnly)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border min-h-[36px] ${
                filterBestSellersOnly
                  ? 'bg-[#751F2B] text-white border-[#751F2B] shadow-xs'
                  : 'bg-white text-[#3B2118]/80 border-[#EADCCB] hover:border-[#751F2B]'
              }`}
            >
              ⭐ Best Sellers
            </button>
          </div>
        </div>

        {/* Category Tabs: Horizontally Scrollable on Mobile with Smooth Scrolling */}
        <div className="overflow-x-auto pb-3 mb-6 sm:mb-8 no-scrollbar touch-pan-x" style={{ WebkitOverflowScrolling: 'touch' }}>
          <div className="flex items-center gap-2 min-w-max px-0.5">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 shadow-2xs whitespace-nowrap min-h-[38px] ${
                    isSelected
                      ? 'bg-[#3B2118] text-[#FFF8EF] shadow-md scale-102'
                      : 'bg-white text-[#3B2118]/80 border border-[#EADCCB] hover:bg-[#EADCCB]/40 hover:text-[#3B2118]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Count & Guide Note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#3B2118]/70 mb-6 gap-1">
          <span>Showing <strong>{filteredProducts.length}</strong> items in catalogue</span>
          {source === 'bundled' && (
            <span className="text-amber-800 font-semibold">Offline copy — live menu unavailable.</span>
          )}
          <span className="italic">*2 kg &amp; above: custom quote on WhatsApp · standard cakes are egg</span>
        </div>

        {/* Products Grid */}
        {!loaded ? (
          <div aria-busy="true" aria-live="polite">
            <p className="text-xs text-[#3B2118]/60 mb-3">Loading the cake menu…</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="rounded-3xl border border-[#EADCCB]/80 bg-white overflow-hidden animate-pulse"
                >
                  <div className="aspect-4/3 bg-[#EADCCB]/40" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 w-2/3 rounded-full bg-[#EADCCB]/60" />
                    <div className="h-3 w-full rounded-full bg-[#EADCCB]/40" />
                    <div className="h-3 w-4/5 rounded-full bg-[#EADCCB]/40" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#EADCCB] p-8 max-w-md mx-auto">
            <p className="text-lg font-bold text-[#3B2118]">No products match your search</p>
            <p className="text-xs text-[#3B2118]/70 mt-1 mb-4">
              Try clearing filters or search term to view all freshly baked items.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setFilterEgglessOnly(false);
                setFilterBestSellersOnly(false);
              }}
              className="bg-[#C89555] hover:bg-[#A87637] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencySymbol={config.currencySymbol}
                  onOrderNow={(selection) => openOrderModal(product, selection)}
                  onAddToCart={(selection) =>
                    addToCart(
                      product,
                      selection.size,
                      selection.isEggless,
                      '',
                      unitPriceFor(product, selection.size, selection.isEggless)
                    )
                  }
                />
              ))}
            </div>

            {/* View More Button if more than 6 cards */}
            {filteredProducts.length > 6 && (
              <div className="mt-10 sm:mt-12 text-center flex flex-col items-center justify-center">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="inline-flex items-center gap-2 bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] font-bold text-sm px-8 py-3.5 rounded-full shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 group cursor-pointer"
                >
                  <span>
                    {isExpanded
                      ? 'Show Less Products'
                      : `View More Products (${filteredProducts.length - 6} more)`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : 'group-hover:translate-y-0.5'
                    }`}
                  />
                </button>
                <p className="text-xs text-[#3B2118]/60 mt-2.5 font-medium">
                  Showing {visibleProducts.length} of {filteredProducts.length} handcrafted items
                </p>
              </div>
            )}
          </>
        )}

      </div>
    </section>
  );
};

interface CardSelection {
  size: string;
  isEggless: boolean;
}

interface ProductCardProps {
  product: ProductItem;
  currencySymbol: string;
  onOrderNow: (selection: CardSelection) => void;
  onAddToCart: (selection: CardSelection) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currencySymbol,
  onOrderNow,
  onAddToCart,
}) => {
  const [isAdded, setIsAdded] = useState(false);

  // 500g / 1kg selectors, plus egg / eggless — the card is the order configurator.
  const sizes = useMemo(() => {
    const allowed = (product.sizes ?? []).filter(
      (size) => size === SIZE_HALF_KG || size === SIZE_ONE_KG
    );
    return allowed.length > 0 ? allowed : [SIZE_HALF_KG, SIZE_ONE_KG];
  }, [product.sizes]);

  const [size, setSize] = useState<string>(
    sizes.includes(SIZE_HALF_KG) ? SIZE_HALF_KG : sizes[0]
  );
  const [isEggless, setIsEggless] = useState(false);

  // Chocolate cakes never offer eggless (the API enforces the same rule).
  const canEggless = Boolean(product.isEgglessAvailable) && !isChocolateProduct(product);
  const egglessSelected = canEggless && isEggless;
  const price = unitPriceFor(product, size, egglessSelected);

  const selection: CardSelection = { size, isEggless: egglessSelected };

  const handleAddClick = () => {
    onAddToCart(selection);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-[#EADCCB]/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group hover:-translate-y-1">
      
      {/* Product Image Container */}
      <div className="relative aspect-4/3 overflow-hidden bg-[#FFF8EF]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {product.isBestSeller && (
            <span className="bg-[#751F2B] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
              Best Seller
            </span>
          )}
          {product.isChefsSpecial && (
            <span className="bg-[#C89555] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
              Chef's Special
            </span>
          )}
        </div>

        {/* Dietary Pill */}
        {canEggless && (
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs text-[#1b5e20] text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200 shadow-xs">
            🌱 Eggless option
          </div>
        )}

        {/* Category Pill Tag on bottom */}
        <div className="absolute bottom-3 left-3 bg-[#3B2118]/80 text-[#FFF8EF] text-[10px] font-semibold px-2.5 py-0.5 rounded-md backdrop-blur-xs">
          {product.category}
        </div>
      </div>

      {/* Product Information Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col text-left">
        
        {/* Title */}
        <h3 className="font-serif-heading text-base sm:text-lg font-bold text-[#3B2118] group-hover:text-[#751F2B] transition-colors leading-snug mb-1.5">
          {product.name}
        </h3>

        {/* Description */}
        <p className="text-xs text-[#3B2118]/75 leading-relaxed line-clamp-2 mb-3">
          {product.description}
        </p>

        {/* Size + egg preference selectors */}
        <div className="space-y-2 mb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3B2118]/45 mr-0.5">
              Size
            </span>
            {sizes.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSize(option)}
                aria-pressed={size === option}
                className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors min-h-[30px] ${
                  size === option
                    ? 'bg-[#3B2118] text-white border-[#3B2118]'
                    : 'bg-white text-[#3B2118]/75 border-[#EADCCB] hover:border-[#C89555]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3B2118]/45 mr-0.5">
              Egg
            </span>
            <button
              type="button"
              onClick={() => setIsEggless(false)}
              aria-pressed={!egglessSelected}
              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors min-h-[30px] ${
                !egglessSelected
                  ? 'bg-[#3B2118] text-white border-[#3B2118]'
                  : 'bg-white text-[#3B2118]/75 border-[#EADCCB] hover:border-[#C89555]'
              }`}
            >
              Egg
            </button>
            <button
              type="button"
              onClick={() => setIsEggless(true)}
              disabled={!canEggless}
              aria-pressed={egglessSelected}
              title={
                canEggless
                  ? `Eggless for ${size} · +${currencySymbol}${egglessSurchargeFor(product, size)}`
                  : 'Chocolate cakes are not available eggless'
              }
              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors min-h-[30px] disabled:opacity-40 disabled:cursor-not-allowed ${
                egglessSelected
                  ? 'bg-[#1b5e20] text-white border-[#1b5e20]'
                  : 'bg-white text-[#3B2118]/75 border-[#EADCCB] hover:border-[#1b5e20]'
              }`}
            >
              🌱 Eggless
              {canEggless && (
                <span className="ml-1 opacity-70">
                  +{currencySymbol}
                  {egglessSurchargeFor(product, size)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Price & Actions */}
        <div className="mt-auto pt-3 border-t border-[#EADCCB]/60 flex items-center justify-between gap-2">
          
          {/* Price for the current selection */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase text-[#3B2118]/50 font-bold">
              {size}
              {egglessSelected ? ' · Eggless' : ''}
            </span>
            <span className="font-serif-heading text-base sm:text-lg font-bold text-[#3B2118]">
              {currencySymbol}
              {price.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Action Buttons (Touch Friendly: min-height 42px) */}
          <div className="flex items-center gap-1.5">
            {/* Quick Add to Bag */}
            <button
              onClick={handleAddClick}
              className={`p-2.5 rounded-full border transition-all duration-200 min-w-[40px] min-h-[40px] flex items-center justify-center ${
                isAdded
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-[#FFF8EF] text-[#3B2118] border-[#EADCCB] hover:bg-[#EADCCB]/50'
              }`}
              title="Add to order list"
              aria-label={`Add ${product.name} to order list`}
            >
              {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>

            {/* Direct Order Now Modal */}
            <button
              onClick={() => onOrderNow(selection)}
              className="inline-flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold px-3.5 py-2.5 rounded-full shadow-xs hover:shadow-md transition-all active:scale-95 min-h-[40px]"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>Order Now</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
