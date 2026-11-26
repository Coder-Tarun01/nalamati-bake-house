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
  if (rest.body && !finalHeaders.has('Content-Type')) {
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

export type ProductInput = Omit<ProductItem, 'id'>;

export interface ServiceArea {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  isActive: boolean;
}

export interface ServiceAreaInput {
  name: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  isActive: boolean;
}

export interface Serviceability {
  serviceable: boolean;
  areaName: string | null;
  distanceKm: number | null;
  radiusKm: number | null;
  message: string;
}

export interface GeocodePlace {
  displayName: string;
  latitude: number;
  longitude: number;
  kind: string | null;
}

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

  // ---- Delivery service areas ------------------------------------------------ //
  listServiceAreas() {
    return request<ServiceArea[]>('/service-areas', { auth: true });
  },

  createServiceArea(input: ServiceAreaInput) {
    return request<ServiceArea>('/service-areas', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  updateServiceArea(id: number, input: ServiceAreaInput) {
    return request<ServiceArea>(`/service-areas/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(input),
    });
  },

  setServiceAreaActive(id: number, isActive: boolean) {
    return request<ServiceArea>(`/service-areas/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ isActive }),
    });
  },

  deleteServiceArea(id: number) {
    return request<void>(`/service-areas/${id}`, { method: 'DELETE', auth: true });
  },

  checkServiceability(latitude: number, longitude: number) {
    return request<Serviceability>('/service-areas/check', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });
  },

  geocode(query: string) {
    return request<GeocodePlace[]>(`/geocode?q=${encodeURIComponent(query)}`);
  },
};
