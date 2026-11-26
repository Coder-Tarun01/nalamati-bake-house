import React from 'react';
import { Truck } from 'lucide-react';

/**
 * Delivery notice pinned above the main navigation.
 *
 * Height (`min-h-11` = 44px) is mirrored by the header spacer in `Navbar.tsx` and the
 * mobile menu overlay offsets, so keep them in sync if this ever changes.
 */
export const TopBar: React.FC = () => {
  return (
    <div className="min-h-11 bg-[#3B2118] border-b border-[#C89555]/30 flex items-center">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 w-full flex items-center justify-center gap-2">
        <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C89555] shrink-0" aria-hidden="true" />
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#FFF8EF] leading-snug text-center">
          Delivery charges may vary depending on your location. Please contact us directly for delivery details and
          applicable charges.
        </p>
      </div>
    </div>
  );
};
