import React from 'react';

/**
 * Official brand mark. `public/logo-192.png` is a 192×192 optimised derivative of the
 * 1254×1254 master PNG (kept in `src/assets/brand/logo-master-1254.png`, not shipped).
 *
 * The artwork is a gold emblem on a black disc and the derivatives are exported with a
 * circular alpha mask, so the mark needs no plate, ring or clipping of its own — it reads
 * on the cream pages and on the chocolate theme alike.
 */
export const BRAND_LOGO_SRC = '/logo-192.png';

interface BrandLogoProps {
  alt: string;
  /** Size + extra classes, e.g. `w-10 h-10`. */
  className?: string;
  /** Above-the-fold usage (header): load eagerly instead of lazily. */
  priority?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  alt,
  className = 'w-10 h-10',
  priority = false,
}) => (
  <img
    src={BRAND_LOGO_SRC}
    alt={alt}
    width={192}
    height={192}
    loading={priority ? 'eager' : 'lazy'}
    decoding="async"
    className={`shrink-0 object-contain ${className}`}
  />
);
