import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import type { ProductItem } from '../types/bakery';
import type { ProductInput } from './api';
import { saveProduct } from './catalogStore';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop';

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-3.5 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1';

interface AdminProductFormProps {
  product: ProductItem | null;
  categories: string[];
  currencySymbol: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export const AdminProductForm: React.FC<AdminProductFormProps> = ({
  product,
  categories,
  currencySymbol,
  onClose,
  onSaved,
}) => {
  const [form, setForm] = useState({
    name: product?.name ?? '',
    category: product?.category ?? categories[0] ?? '',
    price: product ? String(product.price) : '',
    unit: product?.unit ?? '',
    image: product?.image ?? '',
    description: product?.description ?? '',
    sizes: (product?.sizes ?? []).join(', '),
    flavors: (product?.flavors ?? []).join(', '),
    preparationTime: product?.preparationTime ?? '',
    isBestSeller: product?.isBestSeller ?? false,
    isEgglessAvailable: product?.isEgglessAvailable ?? false,
    isChefsSpecial: product?.isChefsSpecial ?? false,
  });
  const [error, setError] = useState('');

  const setText = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const setFlag = (key: keyof typeof form, value: boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const price = Number(form.price);
    if (!form.name.trim()) return setError('Product name is required.');
    if (!form.category.trim()) return setError('Please choose a category.');
    if (!Number.isFinite(price) || price <= 0) return setError('Enter a price greater than zero.');
    if (!form.description.trim()) return setError('Add a short description for the product card.');

    const toList = (value: string) =>
      value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);

    const payload: ProductInput = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      price,
      priceDisplay: `${currencySymbol}${price.toLocaleString('en-IN')}`,
      unit: form.unit.trim() || undefined,
      image: form.image.trim() || FALLBACK_IMAGE,
      sizes: toList(form.sizes),
      flavors: toList(form.flavors),
      preparationTime: form.preparationTime.trim() || undefined,
      isBestSeller: form.isBestSeller,
      isEgglessAvailable: form.isEgglessAvailable,
      isChefsSpecial: form.isChefsSpecial,
    };

    const result = await saveProduct(payload, product?.id);
    if (!result.ok) return setError(result.error);
    onSaved(product ? 'Product updated successfully.' : 'Product added successfully.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-6">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-2xl bg-white rounded-3xl border border-[#EADCCB] shadow-2xl my-6"
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#EADCCB]">
          <h2 className="font-serif-heading text-lg font-bold text-[#3B2118]">
            {product ? 'Edit product' : 'Add product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full text-[#3B2118]/60 hover:text-[#3B2118] hover:bg-[#FFF8EF] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="admin-name">Name *</label>
              <input
                id="admin-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setText('name', event.target.value)}
                placeholder="e.g. Belgian Truffle Birthday Cake"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-category">Category *</label>
              <select
                id="admin-category"
                className={inputClass}
                value={form.category}
                onChange={(event) => setText('category', event.target.value)}
              >
                {categories.length === 0 && <option value="">No categories yet</option>}
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-price">Price ({currencySymbol}) *</label>
              <input
                id="admin-price"
                type="number"
                min="0"
                step="1"
                className={inputClass}
                value={form.price}
                onChange={(event) => setText('price', event.target.value)}
                placeholder="850"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-unit">Unit / weight</label>
              <input
                id="admin-unit"
                className={inputClass}
                value={form.unit}
                onChange={(event) => setText('unit', event.target.value)}
                placeholder="1 kg (serves 8-10)"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-prep">Preparation time</label>
              <input
                id="admin-prep"
                className={inputClass}
                value={form.preparationTime}
                onChange={(event) => setText('preparationTime', event.target.value)}
                placeholder="Same-day available (3h notice)"
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="admin-image">Image URL</label>
              <input
                id="admin-image"
                className={inputClass}
                value={form.image}
                onChange={(event) => setText('image', event.target.value)}
                placeholder="https://images.unsplash.com/..."
              />
              {form.image.trim() !== '' && (
                <img
                  src={form.image}
                  alt="Preview"
                  className="mt-2 h-24 w-24 rounded-xl object-cover border border-[#EADCCB]"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="admin-description">Description *</label>
              <textarea
                id="admin-description"
                rows={3}
                className={inputClass}
                value={form.description}
                onChange={(event) => setText('description', event.target.value)}
                placeholder="Short, appetising description shown on the product card."
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-sizes">Sizes (comma separated)</label>
              <input
                id="admin-sizes"
                className={inputClass}
                value={form.sizes}
                onChange={(event) => setText('sizes', event.target.value)}
                placeholder="500g, 1 kg, 2 kg"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-flavors">Flavours (comma separated)</label>
              <input
                id="admin-flavors"
                className={inputClass}
                value={form.flavors}
                onChange={(event) => setText('flavors', event.target.value)}
                placeholder="Belgian Dark Chocolate, Red Velvet"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            {[
              { key: 'isBestSeller', label: 'Best seller' },
              { key: 'isEgglessAvailable', label: 'Eggless available' },
              { key: 'isChefsSpecial', label: "Chef's special" },
            ].map((flag) => (
              <label key={flag.key} className="flex items-center gap-2 text-xs font-semibold text-[#3B2118]">
                <input
                  type="checkbox"
                  checked={Boolean(form[flag.key as keyof typeof form])}
                  onChange={(event) => setFlag(flag.key as keyof typeof form, event.target.checked)}
                  className="w-4 h-4 accent-[#751F2B]"
                />
                {flag.label}
              </label>
            ))}
          </div>

          {error !== '' && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 px-6 py-4 border-t border-[#EADCCB]">
          <button
            type="submit"
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white py-3 rounded-full font-bold text-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            {product ? 'Save changes' : 'Add product'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-3 rounded-full font-semibold text-sm text-[#3B2118] bg-[#FFF8EF] border border-[#EADCCB] hover:bg-[#EADCCB]/60 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
