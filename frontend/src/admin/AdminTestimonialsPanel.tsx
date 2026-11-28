import React, { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { api, type TestimonialRecord } from './api';
import { subscribeLive } from './liveEvents';
import { ExportImportButtons } from './ExportImportButtons';
import { downloadJson, isRecord, listFrom, readJsonFile } from './importExport';
import { useDialog } from '../components/dialogs/useDialog';

interface AdminTestimonialsPanelProps {
  onToast: (message: string) => void;
}

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-3.5 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1';

const EMPTY_FORM = {
  id: null as string | null,
  customerName: '',
  location: '',
  occasion: '',
  rating: 5,
  review: '',
  dateLabel: '',
  isVerified: true,
};

export const AdminTestimonialsPanel: React.FC<AdminTestimonialsPanelProps> = ({ onToast }) => {
  const { confirm } = useDialog();
  const [items, setItems] = useState<TestimonialRecord[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');

  const refresh = async () => {
    try {
      setItems(await api.listTestimonials());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the reviews.');
    }
  };

  useEffect(() => {
    void refresh();
    // Keep other admin tabs/devices in sync after any review change.
    return subscribeLive('testimonials', () => void refresh());
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setError('');
  };

  const startEdit = (item: TestimonialRecord) => {
    setForm({
      id: item.id,
      customerName: item.customerName,
      location: item.location,
      occasion: item.occasion,
      rating: item.rating,
      review: item.review,
      dateLabel: item.dateLabel,
      isVerified: item.isVerified,
    });
    setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const customerName = form.customerName.trim();
    const review = form.review.trim();

    if (customerName.length < 2) return setError('Enter the customer name (initials are fine).');
    if (review.length < 10) return setError('The review text is too short — paste what the customer actually said.');

    setSaving(true);
    setError('');

    try {
      const payload = {
        customerName,
        location: form.location.trim(),
        occasion: form.occasion.trim(),
        rating: form.rating,
        review,
        dateLabel: form.dateLabel.trim(),
        isVerified: form.isVerified,
      };

      if (form.id === null) {
        await api.createTestimonial(payload);
        onToast('Review published on the testimonials page.');
      } else {
        await api.updateTestimonial(form.id, payload);
        onToast('Review updated.');
      }

      resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the review.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: TestimonialRecord) => {
    const shouldDelete = await confirm({
      title: 'Remove this review?',
      message: `The review from "${item.customerName}" will be removed from the website.`,
      confirmLabel: 'Delete review',
      tone: 'danger',
    });
    if (!shouldDelete) return;

    try {
      await api.deleteTestimonial(item.id);
      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
      if (form.id === item.id) resetForm();
      onToast('Review removed.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete the review.');
    }
  };

  const handleExport = () => {
    downloadJson('testimonials.json', {
      testimonials: items.map(
        ({ customerName, location, occasion, rating, review, dateLabel, isVerified }) => ({
          customerName,
          location,
          occasion,
          rating,
          review,
          dateLabel,
          isVerified,
        })
      ),
    });
    onToast('Testimonials exported as testimonials.json.');
  };

  const handleImport = async (file: File) => {
    try {
      const list = listFrom(await readJsonFile(file), 'testimonials');
      if (!list) {
        onToast('That file has no "testimonials" array.');
        return;
      }

      const existing = new Set(
        items.map((item) => `${item.customerName.toLowerCase()}|${item.review.toLowerCase()}`)
      );
      const rows: {
        customerName: string;
        location: string;
        occasion: string;
        rating: number;
        review: string;
        dateLabel: string;
        isVerified: boolean;
      }[] = [];
      let invalid = 0;

      for (const entry of list) {
        if (!isRecord(entry)) {
          invalid += 1;
          continue;
        }
        const customerName = String(entry.customerName ?? '').trim();
        const review = String(entry.review ?? '').trim();
        if (customerName.length < 2 || review.length < 10) {
          invalid += 1;
          continue;
        }
        const key = `${customerName.toLowerCase()}|${review.toLowerCase()}`;
        if (existing.has(key)) continue; // same review already published
        existing.add(key);
        const rating = Number(entry.rating);
        rows.push({
          customerName,
          location: String(entry.location ?? '').trim(),
          occasion: String(entry.occasion ?? '').trim(),
          rating: Number.isFinite(rating) ? Math.min(5, Math.max(1, Math.round(rating))) : 5,
          review,
          dateLabel: String(entry.dateLabel ?? '').trim(),
          isVerified: entry.isVerified !== false,
        });
      }

      if (rows.length === 0) {
        onToast(
          invalid > 0
            ? 'No valid rows in that file — each row needs a customer name and a review of at least 10 characters.'
            : 'Every review in that file already exists.'
        );
        return;
      }

      let added = 0;
      let failed = 0;
      for (const row of rows) {
        try {
          await api.createTestimonial(row);
          added += 1;
        } catch {
          failed += 1;
        }
      }

      onToast(
        `Imported ${added} review${added === 1 ? '' : 's'}${
          failed > 0 ? `, ${failed} failed` : ''
        }${invalid > 0 ? `, ${invalid} invalid` : ''}.`
      );
      await refresh();
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not import that file.');
    }
  };

  // Filter the list as the owner types — matches the name, locality, occasion or review text.
  const term = query.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      term === '' ||
      item.customerName.toLowerCase().includes(term) ||
      item.location.toLowerCase().includes(term) ||
      item.occasion.toLowerCase().includes(term) ||
      item.review.toLowerCase().includes(term)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Testimonials</h2>
          <p className="text-xs text-[#3B2118]/60 max-w-xl">
            Publish only reviews you actually received. The average rating and review count on the
            site are calculated from this list.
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
            <label className={labelClass} htmlFor="review-name">
              Customer name *
            </label>
            <input
              id="review-name"
              className={inputClass}
              value={form.customerName}
              onChange={(event) => setForm({ ...form, customerName: event.target.value })}
              placeholder="e.g. Priya R."
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="review-location">
              Locality
            </label>
            <input
              id="review-location"
              className={inputClass}
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
              placeholder="e.g. Sarpavaram, Kakinada"
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="review-occasion">
              Occasion
            </label>
            <input
              id="review-occasion"
              className={inputClass}
              value={form.occasion}
              onChange={(event) => setForm({ ...form, occasion: event.target.value })}
              placeholder="e.g. 30th Birthday Celebration"
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="review-rating">
              Rating
            </label>
            <select
              id="review-rating"
              className={inputClass}
              value={form.rating}
              onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} star{value === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="review-text">
            Review *
          </label>
          <textarea
            id="review-text"
            rows={3}
            className={`${inputClass} resize-none`}
            value={form.review}
            onChange={(event) => setForm({ ...form, review: event.target.value })}
            placeholder="Paste the customer's feedback exactly as they wrote it"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:items-end">
          <div>
            <label className={labelClass} htmlFor="review-date">
              Date label
            </label>
            <input
              id="review-date"
              className={inputClass}
              value={form.dateLabel}
              onChange={(event) => setForm({ ...form, dateLabel: event.target.value })}
              placeholder="e.g. March 2026"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#3B2118] cursor-pointer select-none pb-2.5">
            <input
              type="checkbox"
              checked={form.isVerified}
              onChange={(event) => setForm({ ...form, isVerified: event.target.checked })}
              className="w-4 h-4 accent-[#751F2B] cursor-pointer"
            />
            Verified order (shows the green tick)
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
          >
            {form.id === null ? <Plus className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {saving ? 'Saving…' : form.id === null ? 'Publish review' : 'Save changes'}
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
          placeholder="Search reviews by name, locality, occasion or text…"
          aria-label="Search testimonials"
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
            No reviews yet — the testimonials page shows an empty state until you publish the first
            genuine review.
          </p>
        )}

        {items.length > 0 && filteredItems.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            No review matches “{query.trim()}”. Try a different name or locality.
          </p>
        )}

        {filteredItems.map((item) => (
          <div key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-semibold text-sm text-[#3B2118] truncate">{item.customerName}</p>
                <span className="flex text-[#C89555] shrink-0" aria-label={`${item.rating} stars`}>
                  {[...Array(item.rating)].map((_, index) => (
                    <Star key={index} className="w-3 h-3 fill-current" />
                  ))}
                </span>
              </div>
              <p className="text-[11px] text-[#3B2118]/60 truncate">
                {[item.occasion, item.location, item.dateLabel].filter(Boolean).join(' · ')}
              </p>
              <p className="text-xs text-[#3B2118]/75 mt-1 line-clamp-2">{item.review}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-[#751F2B] hover:bg-[#FFF8EF]"
                aria-label={`Edit review by ${item.customerName}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(item)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-red-600 hover:bg-red-50"
                aria-label={`Delete review by ${item.customerName}`}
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

