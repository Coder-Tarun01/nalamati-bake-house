import React, { useEffect, useState } from 'react';
import { Check, ImagePlus, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { api, GALLERY_CATEGORIES, type GalleryImage } from './api';
import { subscribeLive } from './liveEvents';
import { ExportImportButtons } from './ExportImportButtons';
import { downloadJson, isRecord, listFrom, readJsonFile } from './importExport';
import { useDialog } from '../components/dialogs/useDialog';

interface AdminGalleryPanelProps {
  onToast: (message: string) => void;
}

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-3.5 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1';

const EMPTY_FORM = {
  id: null as string | null,
  title: '',
  category: 'Custom Cake Designs' as string,
  description: '',
  image: '',
  tags: '',
};

export const AdminGalleryPanel: React.FC<AdminGalleryPanelProps> = ({ onToast }) => {
  const { confirm } = useDialog();
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');

  const refresh = async () => {
    try {
      setItems(await api.listGallery());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the gallery.');
    }
  };

  useEffect(() => {
    void refresh();
    // Keep other admin tabs/devices in sync after any gallery change.
    return subscribeLive('gallery', () => void refresh());
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setError('');
  };

  const startEdit = (item: GalleryImage) => {
    setForm({
      id: item.id,
      title: item.title,
      category: item.category,
      description: item.description,
      image: item.image,
      tags: item.tags.join(', '),
    });
    setError('');
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const uploaded = await api.uploadGalleryImage(file);
      setForm((prev) => ({ ...prev, image: uploaded.url }));
      onToast('Photo uploaded — now give it a title and save.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload that photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const title = form.title.trim();
    if (title.length < 2) return setError('Give the photo a short title (for example "Belgian Truffle Cake").');
    if (!form.image.trim()) return setError('Upload a photo (or paste an image URL) first.');

    setSaving(true);
    setError('');

    try {
      const payload = {
        title,
        category: form.category,
        description: form.description.trim(),
        image: form.image.trim(),
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      if (form.id === null) {
        await api.createGalleryItem(payload);
        onToast('Photo added to the gallery.');
      } else {
        await api.updateGalleryItem(form.id, payload);
        onToast('Gallery photo updated.');
      }

      resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: GalleryImage) => {
    const shouldDelete = await confirm({
      title: 'Remove this photo?',
      message: `"${item.title}" will be deleted from the public gallery. Re-upload the photo later if you change your mind.`,
      confirmLabel: 'Delete photo',
      tone: 'danger',
    });
    if (!shouldDelete) return;

    try {
      await api.deleteGalleryItem(item.id);
      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
      if (form.id === item.id) resetForm();
      onToast('Photo removed from the gallery.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete the photo.');
    }
  };

  const handleExport = () => {
    downloadJson('gallery.json', {
      gallery: items.map(({ title, category, description, image, tags }) => ({
        title,
        category,
        description,
        image,
        tags,
      })),
    });
    onToast('Gallery exported as gallery.json.');
  };

  const handleImport = async (file: File) => {
    try {
      const list = listFrom(await readJsonFile(file), 'gallery');
      if (!list) {
        onToast('That file has no "gallery" array.');
        return;
      }

      const existing = new Set(
        items.map((item) => `${item.title.toLowerCase()}|${item.image}`)
      );
      const rows: {
        title: string;
        category: string;
        description: string;
        image: string;
        tags: string[];
      }[] = [];
      let invalid = 0;

      for (const entry of list) {
        if (!isRecord(entry)) {
          invalid += 1;
          continue;
        }
        const title = String(entry.title ?? '').trim();
        const image = String(entry.image ?? '').trim();
        if (title.length < 2 || image === '') {
          invalid += 1;
          continue;
        }
        const key = `${title.toLowerCase()}|${image}`;
        if (existing.has(key)) continue; // identical photo already in the gallery
        existing.add(key);
        rows.push({
          title,
          category: String(entry.category ?? 'Custom Cake Designs').trim() || 'Custom Cake Designs',
          description: String(entry.description ?? '').trim(),
          image,
          tags: Array.isArray(entry.tags)
            ? entry.tags.map((tag) => String(tag).trim()).filter(Boolean)
            : [],
        });
      }

      if (rows.length === 0) {
        onToast(
          invalid > 0
            ? 'No valid rows in that file — each row needs a title and an image URL.'
            : 'Every photo in that file already exists.'
        );
        return;
      }

      let added = 0;
      let failed = 0;
      for (const row of rows) {
        try {
          await api.createGalleryItem(row);
          added += 1;
        } catch {
          failed += 1;
        }
      }

      onToast(
        `Imported ${added} photo${added === 1 ? '' : 's'}${
          failed > 0 ? `, ${failed} failed` : ''
        }${invalid > 0 ? `, ${invalid} invalid` : ''}.`
      );
      await refresh();
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not import that file.');
    }
  };

  // Filter the list as the owner types — matches title, category or any tag.
  const term = query.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      term === '' ||
      item.title.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term) ||
      item.tags.some((tag) => tag.toLowerCase().includes(term))
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Gallery</h2>
          <p className="text-xs text-[#3B2118]/60 max-w-xl">
            Upload real photos of your cakes and bakes. The public gallery shows exactly this list —
            nothing else. Images are stored in <code>backend/media/gallery</code>.
          </p>
        </div>
        <ExportImportButtons onExport={handleExport} onImport={handleImport} />
      </div>

      {error !== '' && (
        <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#EADCCB] p-4 sm:p-5 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="gallery-title">
              Title *
            </label>
            <input
              id="gallery-title"
              className={inputClass}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="e.g. Belgian Truffle Celebration Cake"
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="gallery-category">
              Category
            </label>
            <select
              id="gallery-category"
              className={inputClass}
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              {GALLERY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="gallery-image-url">
            Photo *
          </label>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <input
              id="gallery-image-url"
              className={inputClass}
              value={form.image}
              onChange={(event) => setForm({ ...form, image: event.target.value })}
              placeholder="/media/gallery/… or an https:// image URL"
            />
            <label className="shrink-0 inline-flex items-center justify-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] hover:bg-[#EADCCB]/60 text-xs font-bold text-[#3B2118]">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading…' : 'Upload photo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={uploading}
                onChange={(event) => void handleUpload(event.target.files?.[0])}
              />
            </label>
          </div>
          {form.image.trim() !== '' && (
            <img
              src={form.image}
              alt="Selected gallery photo preview"
              className="mt-2 h-24 w-24 rounded-xl object-cover border border-[#EADCCB]"
            />
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor="gallery-tags">
            Tags (comma separated)
          </label>
          <input
            id="gallery-tags"
            className={inputClass}
            value={form.tags}
            onChange={(event) => setForm({ ...form, tags: event.target.value })}
            placeholder="Chocolate, Birthday, Best Seller"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="gallery-description">
            Description
          </label>
          <textarea
            id="gallery-description"
            rows={2}
            className={`${inputClass} resize-none`}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Short note shown in the photo lightbox"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
          >
            {form.id === null ? <Plus className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {saving ? 'Saving…' : form.id === null ? 'Add photo' : 'Save changes'}
          </button>

          {form.id !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-xs text-[#3B2118] bg-[#FFF8EF] border border-[#EADCCB] hover:bg-[#EADCCB]/60"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>
      </form>



      <div className="relative">
        <Search
          className="w-4 h-4 text-[#3B2118]/40 absolute left-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search photos by title, category or tag…"
          aria-label="Search gallery photos"
          className="w-full bg-white border border-[#EADCCB] rounded-full pl-10 pr-10 py-2.5 text-sm text-[#3B2118] placeholder:text-[#3B2118]/40 focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20"
        />
        {query !== '' && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#3B2118]/40 hover:text-[#751F2B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#EADCCB] divide-y divide-[#EADCCB]/70">
        {items.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            No photos yet — the public gallery shows an empty state until you add the first one.
          </p>
        )}

        {items.length > 0 && filteredItems.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            No photo matches “{query.trim()}”. Try a different title, category or tag.
          </p>
        )}

        {filteredItems.map((item) => (
          <div key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-14 h-14 rounded-xl object-cover border border-[#EADCCB] shrink-0"
                  loading="lazy"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] flex items-center justify-center shrink-0">
                  <ImagePlus className="w-5 h-5 text-[#3B2118]/40" />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#3B2118] truncate">{item.title}</p>
                <p className="text-[11px] text-[#3B2118]/55 truncate">
                  {item.category}
                  {item.tags.length > 0 ? ` · ${item.tags.map((tag) => `#${tag}`).join(' ')}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-[#751F2B] hover:bg-[#FFF8EF]"
                aria-label={`Edit ${item.title}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(item)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-red-600 hover:bg-red-50"
                aria-label={`Delete ${item.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
