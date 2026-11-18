import React from 'react';
import { Truck } from 'lucide-react';

/**
 * Promotional strip pinned above the main navigation.
 *
 * Height (`h-9` = 36px) is mirrored by the header spacer in `Navbar.tsx` and the
 * mobile menu overlay offsets, so keep them in sync if this ever changes.
 */
export const TopBar: React.FC = () => {
  return (
    <div className="h-9 bg-[#3B2118] border-b border-[#C89555]/30 flex items-center">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full flex items-center justify-center gap-2">
        <Truck className="w-3.5 h-3.5 text-[#C89555] shrink-0" aria-hidden="true" />
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#FFF8EF] whitespace-nowrap">
          Orders above <span className="text-[#C89555] font-bold">₹1000</span> get{' '}
          <span className="text-[#C89555] font-bold">FREE DELIVERY</span>
        </p>
      </div>
    </div>
  );
};
