import React from 'react';

/**
 * Site-wide service-availability announcement pinned above the main navigation.
 *
 * Height (`min-h-11` = 44px) is mirrored by the header spacer in `Navbar.tsx` and the
 * mobile menu overlay offsets, so keep them in sync if this ever changes.
 */
export const TopBar: React.FC = () => {
  return (
    <div className="min-h-11 bg-[#3B2118] border-b border-[#C89555]/30 flex items-center">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 w-full flex items-center justify-center gap-2">
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#FFF8EF] leading-snug text-center">
          <span aria-hidden="true">🎂</span> Freshly baked &amp; delivered exclusively in Kakinada
          and surrounding areas.
        </p>
      </div>
    </div>
  );
};
