import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image as ImageIcon, Save, Trash2, Upload, X } from 'lucide-react';
import type { ProductItem } from '../types/bakery';
import { api, type ProductInput } from './api';
import { saveProduct } from './catalogStore';
import { isChocolateFlavour } from '../utils/pricing';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=900&auto=format&fit=crop';

/** Mirrors the API limits in `backend/app/config.py` / `routers/uploads.py`. */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const formatFileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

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
    priceFull: product?.priceFull != null ? String(product.priceFull) : '',
    unit: product?.unit ?? '500g / 1kg',
    image: product?.image ?? '',
    description: product?.description ?? '',
    flavors: (product?.flavors ?? []).join(', '),
    preparationTime: product?.preparationTime ?? '',
    isBestSeller: product?.isBestSeller ?? false,
    isEgglessAvailable: product?.isEgglessAvailable ?? false,
    egglessSurcharge: String(product?.egglessSurcharge ?? 50),
    egglessSurchargeFull: String(product?.egglessSurchargeFull ?? 100),
    isChefsSpecial: product?.isChefsSpecial ?? false,
  });
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Blob URL for a freshly picked file — derived during render, revoked when it changes.
  const imagePreview = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : ''),
    [imageFile]
  );

  useEffect(() => {
    if (!imagePreview) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const hasImage = Boolean(imageFile) || form.image.trim() !== '';
  const previewSrc = imagePreview || form.image.trim();

  const setText = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const setFlag = (key: keyof typeof form, value: boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // Chocolate cakes can never offer an eggless option (the API rejects it as well).
  const egglessLocked = isChocolateFlavour(form.name, form.flavors);

  const handleImagePicked = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    // Reset so picking the same file again still fires onChange.
    event.target.value = '';
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Choose a PNG, JPEG or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Images must be 5 MB or smaller.');
      return;
    }

    setError('');
    setImageFile(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setText('image', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const price = Number(form.price);
    const priceFull = form.priceFull.trim() === '' ? undefined : Number(form.priceFull);
    if (!form.name.trim()) return setError('Product name is required.');
    if (!form.category.trim()) return setError('Please choose a category.');
    if (!Number.isFinite(price) || price <= 0) return setError('Enter a 500g price greater than zero.');
    if (priceFull !== undefined && (!Number.isFinite(priceFull) || priceFull <= 0)) {
      return setError('Enter a valid 1kg price (or leave it blank).');
    }
    if (!form.description.trim()) return setError('Add a short description for the product card.');

    const toList = (value: string) =>
      value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);

    const eggless = egglessLocked ? false : form.isEgglessAvailable;

    const payload: ProductInput = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      price,
      priceFull,
      priceDisplay: `${currencySymbol}${price.toLocaleString('en-IN')}`,
      unit: form.unit.trim() || '500g / 1kg',
      image: '',
      sizes: ['500g', '1kg'],
      flavors: toList(form.flavors),
      isEgglessAvailable: eggless,
      egglessSurcharge: eggless ? Number(form.egglessSurcharge) || 50 : 0,
      egglessSurchargeFull: eggless ? Number(form.egglessSurchargeFull) || 100 : 0,
      preparationTime: form.preparationTime.trim() || undefined,
      isBestSeller: form.isBestSeller,
      isChefsSpecial: form.isChefsSpecial,
    };

    setIsSaving(true);
    try {
      // The picked file is uploaded only now, so cancelling the form never leaves orphan files.
      let image = form.image.trim();
      if (imageFile) {
        image = (await api.uploadProductImage(imageFile)).url;
      }

      const result = await saveProduct({ ...payload, image: image || FALLBACK_IMAGE }, product?.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSaved(product ? 'Product updated successfully.' : 'Product added successfully.');
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'Image upload failed. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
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
              <label className={labelClass} htmlFor="admin-price">Price 500g ({currencySymbol}) *</label>
              <input
                id="admin-price"
                type="number"
                min="0"
                step="1"
                className={inputClass}
                value={form.price}
                onChange={(event) => setText('price', event.target.value)}
                placeholder="300"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-price-full">Price 1kg ({currencySymbol})</label>
              <input
                id="admin-price-full"
                type="number"
                min="0"
                step="1"
                className={inputClass}
                value={form.priceFull}
                onChange={(event) => setText('priceFull', event.target.value)}
                placeholder="600"
              />
              <button
                type="button"
                onClick={() => setText('priceFull', String((Number(form.price) || 0) * 2))}
                className="mt-1 text-[11px] font-bold text-[#C89555] hover:underline"
              >
                Double the 500g price
              </button>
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
              <span className={labelClass}>Product image</span>
              <div className="flex items-start gap-3">
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#EADCCB] bg-[#FFF8EF]/50 flex items-center justify-center shrink-0">
                  {previewSrc ? (
                    <img
                      src={previewSrc}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-[#3B2118]/30" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] text-[#3B2118] px-3.5 py-2 rounded-full text-xs font-bold transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {hasImage ? 'Replace image' : 'Upload image'}
                    </button>
                    {hasImage && (
                      <button
                        type="button"
                        onClick={clearImage}
                        className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-red-300 hover:text-red-600 text-[#3B2118] px-3.5 py-2 rounded-full text-xs font-bold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#3B2118]/60 leading-relaxed">
                    {imageFile
                      ? `${imageFile.name} · ${formatFileSize(imageFile.size)} — uploaded when you save.`
                      : hasImage
                        ? 'Stored on this site. Pick a new file to replace it.'
                        : 'PNG, JPEG or WebP up to 5 MB. Uploaded to the site, no external links.'}
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                aria-label="Product image"
                className="hidden"
                onChange={handleImagePicked}
              />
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

          {/* Eggless option: locked off for chocolate cakes, surcharge per size otherwise. */}
          <div className="rounded-2xl border border-[#EADCCB] bg-[#FFF8EF]/40 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#3B2118]">🌱 Eggless option available</p>
                <p className="text-[11px] text-[#3B2118]/60 leading-relaxed">
                  {egglessLocked
                    ? 'Not available for chocolate cakes — the API rejects eggless for any cake containing chocolate.'
                    : 'Customers can switch to eggless for the surcharge below. Standard cakes are egg.'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={!egglessLocked && form.isEgglessAvailable}
                disabled={egglessLocked}
                onChange={(event) => setFlag('isEgglessAvailable', event.target.checked)}
                className="w-5 h-5 accent-[#1b5e20] disabled:opacity-40 shrink-0 mt-0.5"
                aria-label="Offer an eggless option"
              />
            </div>

            {!egglessLocked && form.isEgglessAvailable && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass} htmlFor="admin-eggless-half">
                    Eggless surcharge 500g ({currencySymbol})
                  </label>
                  <input
                    id="admin-eggless-half"
                    type="number"
                    min="0"
                    step="10"
                    className={inputClass}
                    value={form.egglessSurcharge}
                    onChange={(event) => setText('egglessSurcharge', event.target.value)}
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="admin-eggless-full">
                    Eggless surcharge 1kg ({currencySymbol})
                  </label>
                  <input
                    id="admin-eggless-full"
                    type="number"
                    min="0"
                    step="10"
                    className={inputClass}
                    value={form.egglessSurchargeFull}
                    onChange={(event) => setText('egglessSurchargeFull', event.target.value)}
                    placeholder="100"
                  />
                </div>
              </div>
            )}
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
            disabled={isSaving}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white py-3 rounded-full font-bold text-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            {isSaving
              ? imageFile
                ? 'Uploading image…'
                : 'Saving…'
              : product
                ? 'Save changes'
                : 'Add product'}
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
