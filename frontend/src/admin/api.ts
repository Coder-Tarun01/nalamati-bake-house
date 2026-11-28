import type { ProductItem } from '../types/bakery';

/**
 * Thin client for the FastAPI backend.
 * Same-origin `/api` in production (nginx proxies it) and via Vite's dev proxy locally.
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';
const TOKEN_KEY = 'bk_admin_token_v1';
const USER_KEY = 'bk_admin_username_v1';

export class ApiRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

export function hasSession(): boolean {
  return Boolean(sessionStorage.getItem(TOKEN_KEY));
}

export function getSessionUsername(): string | null {
  return sessionStorage.getItem(USER_KEY);
}

function storeSession(token: string, username: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, username);
}

export function clearSession(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function parseBody(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const finalHeaders = new Headers(headers);

  if (auth) {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) finalHeaders.set('Authorization', `Bearer ${token}`);
  }
  // FormData bodies must keep the browser-generated multipart Content-Type (with boundary).
  const isMultipart = typeof FormData !== 'undefined' && rest.body instanceof FormData;
  if (rest.body && !isMultipart && !finalHeaders.has('Content-Type')) {
    finalHeaders.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...rest, headers: finalHeaders });
  } catch {
    throw new ApiRequestError(0, 'Cannot reach the server. Please try again in a moment.');
  }

  if (response.status === 204) return undefined as T;

  const data = parseBody(await response.text());
  if (!response.ok) {
    const detail =
      data && typeof data === 'object' && 'detail' in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;
    throw new ApiRequestError(response.status, detail);
  }

  return data as T;
}

export interface CatalogResponse {
  products: ProductItem[];
  categories: string[];
}

/**
 * SSE endpoint that pushes a `catalogue` event whenever the admin panel saves anything.
 * Used by `startCatalogSync()` so every open device refreshes without a page reload.
 */
export function catalogStreamUrl(): string {
  return `${API_BASE}/catalog/stream`;
}

export function getCatalogVersion() {
  return request<{ version: number; updatedAt: number }>('/catalog/version');
}

export type ProductInput = Omit<ProductItem, 'id'>;

export interface ServiceArea {
  id: number;
  locality: string;
  pincode: string;
  isActive: boolean;
}

export interface ServiceAreaInput {
  locality: string;
  /** 6-digit India Post PIN code, e.g. "533005". */
  pincode: string;
}

export interface Serviceability {
  serviceable: boolean;
  locality: string | null;
  pincode: string | null;
  message: string;
}

/** Fixed category list shared by the admin form and the public gallery filters. */
export const GALLERY_CATEGORIES = [
  'Birthday Cakes',
  'Chocolate Cakes',
  'Pastries',
  'Bakery Items',
  'Custom Cake Designs',
  'Storefront',
] as const;

export interface GalleryImage {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  position: number;
}

export type GalleryImageInput = Omit<GalleryImage, 'id' | 'position'>;

export interface TestimonialRecord {
  id: string;
  customerName: string;
  location: string;
  occasion: string;
  rating: number;
  review: string;
  dateLabel: string;
  isVerified: boolean;
  position: number;
}

export type TestimonialInput = Omit<TestimonialRecord, 'id' | 'position'>;

export const api = {
  async login(username: string, password: string) {
    const body = new URLSearchParams({ username, password });
    const data = await request<{ accessToken: string; username: string; expiresIn: number }>(
      '/auth/login',
      {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    );
    storeSession(data.accessToken, data.username);
    return data;
  },

  me() {
    return request<{ username: string }>('/auth/me', { auth: true });
  },

  changePassword(currentPassword: string, newPassword: string) {
    return request<{ detail: string }>('/auth/change-password', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  getCatalog() {
    return request<CatalogResponse>('/catalog');
  },

  createProduct(product: ProductInput) {
    return request<ProductItem>('/products', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(product),
    });
  },

  updateProduct(id: string, product: ProductInput) {
    return request<ProductItem>(`/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(product),
    });
  },

  deleteProduct(id: string) {
    return request<void>(`/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
  },

  /** Empties the catalogue (admin only). Categories are left untouched. */
  deleteAllProducts() {
    return request<CatalogResponse>('/products', { method: 'DELETE', auth: true });
  },

  /** Uploads a product photo; the API stores it under `media/products` and returns its URL. */
  uploadProductImage(file: File) {
    const body = new FormData();
    body.append('file', file);
    return request<{ url: string; size: number }>('/uploads/product-image', {
      method: 'POST',
      auth: true,
      body,
    });
  },

  addCategory(name: string) {
    return request<{ detail: string }>('/categories', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ name }),
    });
  },

  renameCategory(from: string, to: string) {
    return request<{ detail: string }>(`/categories/${encodeURIComponent(from)}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ name: to }),
    });
  },

  deleteCategory(name: string) {
    return request<void>(`/categories/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      auth: true,
    });
  },

  resetCatalog() {
    return request<CatalogResponse>('/catalog/reset', { method: 'POST', auth: true });
  },

  importCatalog(catalog: CatalogResponse) {
    return request<CatalogResponse>('/catalog/import', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(catalog),
    });
  },

  // ---- Delivery service areas (locality + pincode) --------------------------- //
  /** Public: the active localities checkout offers in its searchable dropdown. */
  listServiceAreas() {
    return request<ServiceArea[]>('/service-areas');
  },

  /** Admin: every locality, inactive ones included. */
  listAllServiceAreas() {
    return request<ServiceArea[]>('/service-areas/all', { auth: true });
  },

  createServiceArea(input: ServiceAreaInput) {
    return request<ServiceArea>('/service-areas', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  updateServiceArea(id: number, input: Partial<ServiceAreaInput> & { isActive?: boolean }) {
    return request<ServiceArea>(`/service-areas/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  deleteServiceArea(id: number) {
    return request<void>(`/service-areas/${id}`, { method: 'DELETE', auth: true });
  },

  /**
   * Strict order gate: resolves the chosen service-area row.
   * Unknown id → 404, inactive locality → 409, both with "Service not available at this area".
   */
  validateServiceArea(serviceAreaId: number) {
    return request<Serviceability>('/service-areas/validate', {
      method: 'POST',
      body: JSON.stringify({ serviceAreaId }),
    });
  },

  // ---- Gallery (admin managed, no sample data) -------------------------------- //
  listGallery() {
    return request<GalleryImage[]>('/gallery');
  },

  uploadGalleryImage(file: File) {
    const body = new FormData();
    body.append('file', file);
    return request<{ url: string; size: number }>('/uploads/gallery-image', {
      method: 'POST',
      auth: true,
      body,
    });
  },

  createGalleryItem(input: GalleryImageInput) {
    return request<GalleryImage>('/gallery', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  updateGalleryItem(id: string, input: GalleryImageInput) {
    return request<GalleryImage>(`/gallery/${encodeURIComponent(id)}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  deleteGalleryItem(id: string) {
    return request<void>(`/gallery/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
  },

  // ---- Testimonials (admin managed, no sample data) --------------------------- //
  listTestimonials() {
    return request<TestimonialRecord[]>('/testimonials');
  },

  createTestimonial(input: TestimonialInput) {
    return request<TestimonialRecord>('/testimonials', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  updateTestimonial(id: string, input: TestimonialInput) {
    return request<TestimonialRecord>(`/testimonials/${encodeURIComponent(id)}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  deleteTestimonial(id: string) {
    return request<void>(`/testimonials/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};
