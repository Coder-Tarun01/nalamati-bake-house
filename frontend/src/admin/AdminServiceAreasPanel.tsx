import React, { useEffect, useState } from 'react';
import { Check, MapPin, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api, type ServiceArea } from './api';
import { ExportImportButtons } from './ExportImportButtons';
import { downloadJson, isRecord, listFrom, readJsonFile } from './importExport';
import { useDialog } from '../components/dialogs/useDialog';

interface AdminServiceAreasPanelProps {
  onToast: (message: string) => void;
}

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-3.5 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1';

const EMPTY_FORM = { id: null as number | null, locality: '', pincode: '' };

export const AdminServiceAreasPanel: React.FC<AdminServiceAreasPanelProps> = ({ onToast }) => {
  const { confirm } = useDialog();
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [pincodeFilter, setPincodeFilter] = useState<'all' | 'with' | 'without'>('all');

  const refresh = async () => {
    try {
      setAreas(await api.listAllServiceAreas());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the service areas.');
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setError('');
  };

  const startEdit = (area: ServiceArea) => {
    setForm({ id: area.id, locality: area.locality, pincode: area.pincode });
    setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const locality = form.locality.trim();
    const pincode = form.pincode.trim();

    if (locality.length < 2) return setError('Enter the locality name (for example "Sarpavaram").');
    if (!/^\d{6}$/.test(pincode)) return setError('Pincode must be exactly 6 digits (for example 533005).');

    setSaving(true);
    setError('');

    try {
      if (form.id === null) {
        const created = await api.createServiceArea({ locality, pincode });
        onToast(`${created.locality} - ${created.pincode} added to the service areas.`);
      } else {
        await api.updateServiceArea(form.id, { locality, pincode });
        onToast('Service area updated.');
      }

      resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the service area.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (area: ServiceArea) => {
    try {
      const updated = await api.updateServiceArea(area.id, { isActive: !area.isActive });
      setAreas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      onToast(
        `${area.locality} is now ${updated.isActive ? 'available at checkout' : 'inactive and hidden from checkout'}.`
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not update the service area.');
    }
  };

  const handleDelete = async (area: ServiceArea) => {
    const shouldDelete = await confirm({
      title: 'Remove this service area?',
      message: `Customers in "${area.locality}" (${area.pincode}) will no longer be able to place an order — checkout only accepts active service areas.`,
      confirmLabel: 'Remove service area',
      tone: 'danger',
    });
    if (!shouldDelete) return;

    try {
      await api.deleteServiceArea(area.id);
      setAreas((prev) => prev.filter((item) => item.id !== area.id));
      if (form.id === area.id) resetForm();
      onToast('Service area removed.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not remove the service area.');
    }
  };

  const activeCount = areas.filter((area) => area.isActive).length;

  const handleExport = () => {
    downloadJson('service-areas.json', {
      serviceAreas: areas.map(({ locality, pincode, isActive }) => ({ locality, pincode, isActive })),
    });
    onToast('Service areas exported as service-areas.json.');
  };

  const handleImport = async (file: File) => {
    try {
      const list = listFrom(await readJsonFile(file), 'serviceAreas');
      if (!list) {
        onToast('That file has no "serviceAreas" array.');
        return;
      }

      const existing = new Set(areas.map((area) => area.locality.toLowerCase()));
      const rows: { locality: string; pincode: string; isActive: boolean }[] = [];
      let invalid = 0;

      for (const entry of list) {
        if (!isRecord(entry)) {
          invalid += 1;
          continue;
        }
        const locality = String(entry.locality ?? '').trim();
        const pincode = String(entry.pincode ?? '').trim();
        if (locality.length < 2 || !/^\d{6}$/.test(pincode)) {
          invalid += 1;
          continue;
        }
        const key = locality.toLowerCase();
        if (existing.has(key)) continue; // already in the list — keep the existing row
        existing.add(key); // also de-duplicates rows inside the file
        rows.push({ locality, pincode, isActive: entry.isActive !== false });
      }

      if (rows.length === 0) {
        onToast(
          invalid > 0
            ? 'No valid rows in that file — each row needs a locality and a 6-digit pincode.'
            : 'Every service area in that file already exists.'
        );
        return;
      }

      let added = 0;
      let failed = 0;
      for (const row of rows) {
        try {
          const created = await api.createServiceArea({
            locality: row.locality,
            pincode: row.pincode,
          });
          if (!row.isActive) await api.updateServiceArea(created.id, { isActive: false });
          added += 1;
        } catch {
          failed += 1;
        }
      }

      onToast(
        `Imported ${added} service area${added === 1 ? '' : 's'}${
          failed > 0 ? `, ${failed} failed` : ''
        }${invalid > 0 ? `, ${invalid} invalid` : ''}.`
      );
      await refresh();
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not import that file.');
    }
  };

  const withPincodeCount = areas.filter((area) => area.pincode.trim() !== '').length;
  const withoutPincodeCount = areas.length - withPincodeCount;

  // Filter the list as the owner types — matches the locality name or its pincode, combined with the
  // "with / without pincode" toggle.
  const term = query.trim().toLowerCase();
  const filteredAreas = areas.filter((area) => {
    const hasPincode = area.pincode.trim() !== '';
    const matchesPincode =
      pincodeFilter === 'all' || (pincodeFilter === 'with' ? hasPincode : !hasPincode);
    const matchesTerm =
      term === '' || area.locality.toLowerCase().includes(term) || area.pincode.includes(term);
    return matchesPincode && matchesTerm;
  });

  const pincodeFilterLabel =
    pincodeFilter === 'with' ? 'with a pincode' : 'without a pincode';

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Service Areas</h2>
          <p className="text-xs text-[#3B2118]/60 max-w-xl">
            Checkout asks every customer to search and pick their locality from this list — orders are
            only accepted for an <strong>active</strong> area with its pincode.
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
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px_auto_auto] gap-3 sm:items-end">
          <div>
            <label className={labelClass} htmlFor="area-locality">
              Locality *
            </label>
            <input
              id="area-locality"
              className={inputClass}
              value={form.locality}
              onChange={(event) => setForm({ ...form, locality: event.target.value })}
              placeholder="e.g. Sarpavaram, Turangi, Karapa"
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="area-pincode">
              Pincode *
            </label>
            <input
              id="area-pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={inputClass}
              value={form.pincode}
              onChange={(event) =>
                setForm({ ...form, pincode: event.target.value.replace(/[^0-9]/g, '').slice(0, 6) })
              }
              placeholder="533005"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
          >
            {form.id === null ? <Plus className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            {saving ? 'Saving…' : form.id === null ? 'Add area' : 'Save changes'}
          </button>

          {form.id !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-xs text-[#3B2118] bg-[#FFF8EF] border border-[#EADCCB] hover:bg-[#EADCCB]/60"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>

        <p className="text-[11px] text-[#3B2118]/55">
          Locality names are unique (case-insensitive) and the pincode must be 6 digits. Inactive areas
          stay in this list but disappear from checkout, and their orders are rejected by the API.
        </p>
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
          placeholder="Search service areas by locality or pincode…"
          aria-label="Search service areas"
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

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B2118]/50 mr-1">
          Pincode:
        </span>
        {[
          { id: 'all' as const, label: `All (${areas.length})` },
          { id: 'with' as const, label: `With pincode (${withPincodeCount})` },
          { id: 'without' as const, label: `Without pincode (${withoutPincodeCount})` },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setPincodeFilter(option.id)}
            aria-pressed={pincodeFilter === option.id}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              pincodeFilter === option.id
                ? 'bg-[#3B2118] text-white border-[#3B2118]'
                : 'bg-white text-[#3B2118] border-[#EADCCB] hover:border-[#C89555]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#EADCCB] divide-y divide-[#EADCCB]/70">
        {areas.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            No service areas yet — add your first locality above. Checkout stays closed until at
            least one area is active.
          </p>
        )}

        {areas.length > 0 && (
          <p className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#3B2118]/50">
            {term === '' && pincodeFilter === 'all'
              ? `${activeCount} of ${areas.length} service areas active`
              : `${filteredAreas.length} of ${areas.length} shown · ${activeCount} active`}
          </p>
        )}

        {areas.length > 0 && filteredAreas.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            {term !== ''
              ? `No service area matches “${query.trim()}”${
                  pincodeFilter === 'all' ? '' : ` ${pincodeFilterLabel}`
                }. Try a different spelling or pincode.`
              : `No service area ${pincodeFilterLabel} right now.`}
          </p>
        )}

        {filteredAreas.map((area) => (
          <div key={area.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3">
            <div className="flex items-start gap-2.5 flex-1 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  area.isActive ? 'bg-[#EADCCB]/60 text-[#751F2B]' : 'bg-[#FFF8EF] text-[#3B2118]/40'
                }`}
              >
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#3B2118] truncate">
                  {area.locality}
                  {area.pincode !== '' && ` - ${area.pincode}`}
                  {area.pincode === '' && (
                    <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wider text-[#751F2B] bg-[#EADCCB]/60 px-2 py-0.5 rounded-full">
                      No pincode
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-[#3B2118]/55">
                  {area.isActive ? 'Available at checkout' : 'Inactive — hidden from checkout'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void toggleActive(area)}
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full border transition-colors ${
                  area.isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-[#FFF8EF] text-[#3B2118]/60 border-[#EADCCB]'
                }`}
                aria-pressed={area.isActive}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${area.isActive ? 'bg-emerald-500' : 'bg-[#3B2118]/30'}`}
                />
                {area.isActive ? 'Active' : 'Inactive'}
              </button>
              <button
                type="button"
                onClick={() => startEdit(area)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-[#751F2B] hover:bg-[#FFF8EF]"
                aria-label={`Edit ${area.locality}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(area)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-red-600 hover:bg-red-50"
                aria-label={`Remove ${area.locality}`}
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
