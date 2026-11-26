import { productsData } from '../data/productsData';
import type { ProductItem } from '../types/bakery';
import { api, type ProductInput } from './api';

/**
 * Catalogue store shared by the storefront and the admin panel.
 *
 * The FastAPI backend is the source of truth; the bundled `productsData` is used as an
 * instant first paint and as a read-only fallback when the API is unreachable.
 */

export const DEFAULT_CATEGORIES = [
  'Birthday Cakes',
  'Wedding Cakes',
  'Custom Cakes',
  'Pastries',
  'Cupcakes',
  'Cookies',
  'Biscuits',
  'Desserts',
  'Other Bakery Specials',
];

export interface CatalogState {
  products: ProductItem[];
  categories: string[];
  /** Where the current data came from — useful for an offline banner. */
  source: 'bundled' | 'api';
  loaded: boolean;
}

export type CatalogResult = { ok: true } | { ok: false; error: string };

const listeners = new Set<() => void>();

let state: CatalogState = {
  products: productsData.map((product) => ({ ...product })),
  categories: [...DEFAULT_CATEGORIES],
  source: 'bundled',
  loaded: false,
};

function commit(next: CatalogState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function fromApi(data: { products: ProductItem[]; categories: string[] }): CatalogState {
  return { products: data.products, categories: data.categories, source: 'api', loaded: true };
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

/** Pulls the latest catalogue from the API (keeps bundled data if the API is down). */
export async function loadCatalog(): Promise<void> {
  try {
    commit(fromApi(await api.getCatalog()));
  } catch {
    commit({ ...state, loaded: true });
  }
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

export async function addCategory(name: string): Promise<CatalogResult> {
  const clean = name.trim();
  if (!clean) return { ok: false, error: 'Category name is required.' };

  try {
    await api.addCategory(clean);
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
  commit({ ...state, categories: [...state.categories, clean] });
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
  let parsed: { products?: ProductItem[]; categories?: string[] };
  try {
    parsed = JSON.parse(json) as { products?: ProductItem[]; categories?: string[] };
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
