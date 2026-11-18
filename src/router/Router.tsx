import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LEGACY_HASH_ROUTES, ROUTE_REDIRECTS, normalizePath } from './routes';

interface RouterContextValue {
  path: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | undefined>(undefined);

/** Scrolls to an in-page anchor, honouring the `scroll-mt-*` offset of the target. */
function scrollToAnchor(anchor: string): boolean {
  if (!anchor) return false;
  const element = document.getElementById(anchor);
  if (!element) return false;
  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

/**
 * Resolves the first URL the app is opened with, transparently upgrading
 * legacy single-page hash links (e.g. `/#gallery`) to the new page routes.
 */
function resolveInitialPath(): string {
  const legacyTarget = LEGACY_HASH_ROUTES[window.location.hash.toLowerCase()];
  if (legacyTarget) {
    window.history.replaceState({}, '', legacyTarget);
    return legacyTarget;
  }

  const path = normalizePath(window.location.pathname);
  const redirect = ROUTE_REDIRECTS[path];
  if (redirect) {
    window.history.replaceState({}, '', redirect);
    return normalizePath(redirect);
  }

  return path;
}

/**
 * Lightweight History API router.
 *
 * Chosen over adding a routing dependency: the site only needs static,
 * top-level pages, so a ~60 line router keeps the bundle small while still
 * producing real, shareable URLs (`/products`, `/contact`, ...).
 */
export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [path, setPath] = useState<string>(resolveInitialPath);

  useEffect(() => {
    const handlePopState = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    // Aliases such as `/refund-policy` resolve to their new home (including an anchor).
    const resolved = ROUTE_REDIRECTS[normalizePath(to)] ?? to;
    const [pathPart, anchor = ''] = resolved.split('#');
    const target = normalizePath(pathPart);
    const url = anchor ? `${target}#${anchor}` : target;

    // Already on this page: jump to the anchor (or back to the top).
    if (target === normalizePath(window.location.pathname)) {
      if (scrollToAnchor(anchor)) return;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (options?.replace) {
      window.history.replaceState({}, '', url);
    } else {
      window.history.pushState({}, '', url);
    }
    setPath(target);
  }, []);

  const value = useMemo(() => ({ path, navigate }), [path, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/**
 * Anchor that performs client-side navigation while remaining a real link
 * (middle-click, open-in-new-tab and SEO crawlers keep working).
 */
export const Link: React.FC<LinkProps> = ({ to, onClick, ...rest }) => {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    // Respect browser / new-tab gestures.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (rest.target && rest.target !== '_self') return;
    if (rest.download) return;

    event.preventDefault();
    navigate(to);
  };

  return <a {...rest} href={to} onClick={handleClick} />;
};
