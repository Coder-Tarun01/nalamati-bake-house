import { productsData } from '../data/productsData';
import type { ProductItem } from '../types/bakery';
import { api, catalogStreamUrl, type CatalogResponse, type ProductInput } from './api';
import { emitLive } from './liveEvents';

/**
 * Catalogue store shared by the storefront and the admin panel.
 *
 * The database is the single source of truth: the store starts empty and is filled from
 * `GET /api/catalog`. `startCatalogSync()` keeps every open device current — the API pushes a
 * Server-Sent Event whenever an admin edit is committed, and the store also revalidates on focus
 * and on a slow safety poll. The bundled `productsData` is only used if the API is unreachable.
 */

export const DEFAULT_CATEGORIES = ['Cool Cakes', 'Normal Cakes'];

export interface CatalogState {
  products: ProductItem[];
  categories: string[];
  /** Where the current data came from — `bundled` means the API was unreachable. */
  source: 'bundled' | 'api';
  loaded: boolean;
}

export type CatalogResult = { ok: true } | { ok: false; error: string };

const listeners = new Set<() => void>();

let state: CatalogState = {
  products: [],
  categories: [],
  source: 'api',
  loaded: false,
};

function commit(next: CatalogState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function fromApi(data: CatalogResponse): CatalogState {
  return {
    products: data.products,
    categories: data.categories,
    source: 'api',
    loaded: true,
  };
}

function bundledFallback(): CatalogState {
  return {
    products: productsData.map((product) => ({ ...product })),
    categories: [...DEFAULT_CATEGORIES],
    source: 'bundled',
    loaded: true,
  };
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function subscribeCatalog(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCatalog(): CatalogState {
  return state;
}

/** Refreshes from the API (falls back to the bundled list only while nothing is loaded yet). */
export async function loadCatalog(): Promise<void> {
  try {
    commit(fromApi(await api.getCatalog()));
  } catch {
    // Keep whatever we already show; only a cold start needs the offline fallback.
    commit(state.loaded ? { ...state, source: state.source } : bundledFallback());
  }
}

// --------------------------------------------------------------------------- //
// Live sync: SSE + focus revalidation + safety poll
// --------------------------------------------------------------------------- //
let syncStarted = false;
let eventSource: EventSource | null = null;
let refreshInFlight: Promise<void> | null = null;
let refreshQueued = false;

/** Coalesces bursts of events into a single catalogue fetch. */
function scheduleRefresh(): void {
  if (refreshInFlight) {
    refreshQueued = true;
    return;
  }

  refreshInFlight = loadCatalog().finally(() => {
    refreshInFlight = null;
    if (refreshQueued) {
      refreshQueued = false;
      scheduleRefresh();
    }
  });
}

/**
 * Starts live content syncing and returns a cleanup function.
 *
 * - `GET /api/catalog/stream` (SSE) pushes a frame per topic (`catalogue`, `gallery`,
 *   `testimonials`) on every committed admin edit, so all open storefront/admin tabs update within
 *   ~1s. One connection per tab serves all three topics.
 * - Focus / tab-visible revalidates (covers phones waking up, or blocked SSE).
 * - A 20s poll is a last-resort safety net behind a proxy that strips event streams.
 */
export function startCatalogSync(): () => void {
  if (syncStarted || typeof window === 'undefined') return () => {};
  syncStarted = true;

  void loadCatalog();

  if ('EventSource' in window) {
    eventSource = new EventSource(catalogStreamUrl());
    eventSource.addEventListener('catalogue', () => {
      scheduleRefresh();
      emitLive('catalogue');
    });
    // Gallery + testimonials ride the same connection — pages simply refetch their own list.
    eventSource.addEventListener('gallery', () => emitLive('gallery'));
    eventSource.addEventListener('testimonials', () => emitLive('testimonials'));
    // Errors need no handling: EventSource retries on its own and the poll covers the gap.
  }

  const revalidateContent = () => {
    emitLive('gallery');
    emitLive('testimonials');
  };

  const onVisible = () => {
    if (document.visibilityState !== 'visible') return;
    scheduleRefresh();
    revalidateContent();
  };
  const onFocus = () => {
    scheduleRefresh();
    revalidateContent();
  };

  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onFocus);
  const pollId = window.setInterval(() => {
    scheduleRefresh();
    revalidateContent();
  }, 20_000);

  return () => {
    syncStarted = false;
    eventSource?.close();
    eventSource = null;
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', onFocus);
    window.clearInterval(pollId);
  };
}

export async function saveProduct(input: ProductInput, id?: string): Promise<CatalogResult> {
  if (!input.name.trim()) return { ok: false, error: 'Product name is required.' };
  if (!input.category.trim()) return { ok: false, error: 'Please choose a category.' };
  if (!Number.isFinite(input.price) || input.price < 0) {
    return { ok: false, error: 'Enter a valid price.' };
  }

  try {
    const saved = id ? await api.updateProduct(id, input) : await api.createProduct(input);
    const exists = state.products.some((product) => product.id === saved.id);
    commit({
      ...state,
      products: exists
        ? state.products.map((product) => (product.id === saved.id ? saved : product))
        : [saved, ...state.products],
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
}

export async function deleteProduct(id: string): Promise<CatalogResult> {
  try {
    await api.deleteProduct(id);
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
  commit({ ...state, products: state.products.filter((product) => product.id !== id) });
  return { ok: true };
}

export async function deleteAllProducts(): Promise<CatalogResult> {
  try {
    commit(fromApi(await api.deleteAllProducts()));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
}

export async function addCategory(name: string): Promise<CatalogResult> {
  const clean = name.trim();
  if (!clean) return { ok: false, error: 'Category name is required.' };

  try {
    await api.addCategory(clean);
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
  commit({
    ...state,
    categories: [...state.categories, clean],
  });
  return { ok: true };
}

export async function renameCategory(from: string, to: string): Promise<CatalogResult> {
  const clean = to.trim();
  if (!clean) return { ok: false, error: 'Category name is required.' };

  try {
    await api.renameCategory(from, clean);
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
  commit({
    categories: state.categories.map((category) => (category === from ? clean : category)),
    products: state.products.map((product) =>
      product.category === from ? { ...product, category: clean } : product
    ),
    source: state.source,
    loaded: state.loaded,
  });
  return { ok: true };
}

export async function deleteCategory(name: string): Promise<CatalogResult> {
  const used = state.products.filter((product) => product.category === name).length;
  if (used > 0) {
    return {
      ok: false,
      error: `${used} product${used === 1 ? '' : 's'} still use this category. Move or delete them first.`,
    };
  }

  try {
    await api.deleteCategory(name);
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
  commit({ ...state, categories: state.categories.filter((category) => category !== name) });
  return { ok: true };
}

export async function resetCatalog(): Promise<CatalogResult> {
  try {
    commit(fromApi(await api.resetCatalog()));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
}

export function catalogToJson(): string {
  return JSON.stringify({ products: state.products, categories: state.categories }, null, 2);
}

export async function importCatalog(json: string): Promise<CatalogResult> {
  let parsed: {
    products?: ProductItem[];
    categories?: string[];
  };
  try {
    parsed = JSON.parse(json) as typeof parsed;
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }

  if (!Array.isArray(parsed.products) || !Array.isArray(parsed.categories)) {
    return { ok: false, error: 'File must contain "products" and "categories" arrays.' };
  }

  try {
    commit(
      fromApi(
        await api.importCatalog({
          products: parsed.products,
          categories: parsed.categories.map((category) => String(category)),
        })
      )
    );
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
}
