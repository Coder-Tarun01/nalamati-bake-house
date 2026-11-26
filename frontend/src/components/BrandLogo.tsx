import React from 'react';

/**
 * Official brand mark. `public/logo-192.png` is a 192×192 optimised derivative of the
 * 1254×1254 master PNG (kept in `src/assets/brand/logo-master-1254.png`, not shipped).
 */
export const BRAND_LOGO_SRC = '/logo-192.png';

interface BrandLogoProps {
  alt: string;
  /** Size + extra classes for the cream plate, e.g. `w-10 h-10`. */
  className?: string;
  /** Above-the-fold usage (header): load eagerly instead of lazily. */
  priority?: boolean;
}

/**
 * The logo is dark brown ink on a transparent background, so it sits on a cream plate.
 * The plate colour is deliberately not one of the hexes the dark theme overrides, which
 * keeps the mark legible on the chocolate background too.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  alt,
  className = 'w-10 h-10',
  priority = false,
}) => (
  <span
    className={`inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden bg-[#FBF1E4] ring-1 ring-[#C89555]/45 shadow-sm ${className}`}
  >
    <img
      src={BRAND_LOGO_SRC}
      alt={alt}
      width={192}
      height={192}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className="w-full h-full object-contain p-[5%]"
    />
  </span>
);
