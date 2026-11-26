import React, { useEffect, useState } from 'react';
import { Check, Crosshair, MapPin, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api, type GeocodePlace, type ServiceArea } from './api';
import { useDialog } from '../components/dialogs/useDialog';

interface AdminServiceAreasPanelProps {
  onToast: (message: string) => void;
}

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-3.5 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1';

interface AreaFormState {
  id: number | null;
  name: string;
  latitude: string;
  longitude: string;
  radiusKm: string;
  isActive: boolean;
}

const EMPTY_FORM: AreaFormState = {
  id: null,
  name: '',
  latitude: '',
  longitude: '',
  radiusKm: '15',
  isActive: true,
};

export const AdminServiceAreasPanel: React.FC<AdminServiceAreasPanelProps> = ({ onToast }) => {
  const { confirm } = useDialog();
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AreaFormState>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GeocodePlace[]>([]);

  const refresh = async () => {
    try {
      setAreas(await api.listServiceAreas());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the delivery areas.');
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setQuery('');
    setResults([]);
    setError('');
    setFormOpen(true);
  };

  const openEdit = (area: ServiceArea) => {
    setForm({
      id: area.id,
      name: area.name,
      latitude: String(area.latitude),
      longitude: String(area.longitude),
      radiusKm: String(area.radiusKm),
      isActive: area.isActive,
    });
    setQuery('');
    setResults([]);
    setError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setError('');
    setResults([]);
  };

  const handleSearch = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (query.trim().length < 2) {
      setError('Type at least 2 characters to search.');
      return;
    }
    setSearching(true);
    setError('');
    try {
      const places = await api.geocode(query.trim());
      setResults(places);
      if (places.length === 0) setError('No place found. Try a nearby landmark or the city name.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Location search failed.');
    } finally {
      setSearching(false);
    }
  };

  const pickPlace = (place: GeocodePlace) => {
    setForm((prev) => ({
      ...prev,
      latitude: place.latitude.toFixed(6),
      longitude: place.longitude.toFixed(6),
      name: prev.name.trim() === '' ? place.displayName.split(',')[0].trim() : prev.name,
    }));
    setResults([]);
    setQuery(place.displayName);
    onToast('Location selected — set the radius and save.');
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError('This browser cannot detect your location.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
        onToast('Coordinates filled from your current location.');
      },
      () => setError('Could not read your location. Search for the place instead.')
    );
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();

    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const radiusKm = Number(form.radiusKm);

    if (!form.name.trim()) return setError('Give the area a name (for example "Kakinada").');
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      return setError('Search for the place, or enter a valid latitude (-90 to 90).');
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      return setError('Search for the place, or enter a valid longitude (-180 to 180).');
    }
    if (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 200) {
      return setError('Delivery radius must be between 1 and 200 km.');
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        name: form.name.trim(),
        latitude,
        longitude,
        radiusKm,
        isActive: form.isActive,
      };
      if (form.id === null) {
        await api.createServiceArea(payload);
        onToast('Delivery area added.');
      } else {
        await api.updateServiceArea(form.id, payload);
        onToast('Delivery area updated.');
      }
      closeForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the delivery area.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (area: ServiceArea) => {
    try {
      const updated = await api.setServiceAreaActive(area.id, !area.isActive);
      setAreas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      onToast(`${area.name} is now ${updated.isActive ? 'accepting deliveries' : 'paused'}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not update the area.');
    }
  };

  const handleDelete = async (area: ServiceArea) => {
    const shouldDelete = await confirm({
      title: 'Delete this delivery area?',
      message: `Customers in "${area.name}" will no longer pass the delivery check at checkout.`,
      confirmLabel: 'Delete area',
      tone: 'danger',
    });
    if (!shouldDelete) return;
    try {
      await api.deleteServiceArea(area.id);
      setAreas((prev) => prev.filter((item) => item.id !== area.id));
      onToast('Delivery area deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete the area.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Delivery areas</h2>
          <p className="text-xs text-[#3B2118]/60">
            Customers check their address at checkout — anything inside a circle below is serviceable.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add area
        </button>
      </div>

      {error !== '' && !formOpen && (
        <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#EADCCB] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#3B2118]">
              {form.id === null ? 'New delivery area' : 'Edit delivery area'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="p-1.5 rounded-full text-[#3B2118]/50 hover:bg-[#FFF8EF]"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="area-name">Area name *</label>
              <input
                id="area-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. Kakinada"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="area-search">Find the place on the map</label>
              <div className="flex gap-2">
                <input
                  id="area-search"
                  className={inputClass}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      void handleSearch();
                    }
                  }}
                  placeholder="e.g. Kakinada, Andhra Pradesh"
                />
                <button
                  type="button"
                  onClick={() => void handleSearch()}
                  disabled={searching}
                  className="shrink-0 inline-flex items-center gap-1.5 bg-[#FFF8EF] border border-[#EADCCB] hover:border-[#C89555] px-3.5 rounded-xl text-xs font-bold text-[#3B2118] disabled:opacity-60"
                >
                  <Search className="w-3.5 h-3.5" />
                  {searching ? '...' : 'Search'}
                </button>
              </div>

              {results.length > 0 && (
                <ul className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                  {results.map((place) => (
                    <li key={`${place.latitude}-${place.longitude}`}>
                      <button
                        type="button"
                        onClick={() => pickPlace(place)}
                        className="w-full text-left text-[11px] leading-snug px-2.5 py-2 rounded-lg bg-[#FFF8EF] hover:bg-[#EADCCB]/60 text-[#3B2118]"
                      >
                        {place.displayName}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <label className={labelClass} htmlFor="area-lat">Latitude *</label>
              <input
                id="area-lat"
                className={inputClass}
                value={form.latitude}
                onChange={(event) => setForm({ ...form, latitude: event.target.value })}
                placeholder="16.9891"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="area-lng">Longitude *</label>
              <div className="flex gap-2">
                <input
                  id="area-lng"
                  className={inputClass}
                  value={form.longitude}
                  onChange={(event) => setForm({ ...form, longitude: event.target.value })}
                  placeholder="82.2475"
                />
                <button
                  type="button"
                  onClick={useMyLocation}
                  title="Use my current location"
                  className="shrink-0 px-3 rounded-xl bg-[#FFF8EF] border border-[#EADCCB] hover:border-[#C89555] text-[#3B2118]"
                >
                  <Crosshair className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="area-radius">
                Delivery radius — {form.radiusKm === '' ? '0' : form.radiusKm} km
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="area-radius"
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={form.radiusKm === '' ? '15' : form.radiusKm}
                  onChange={(event) => setForm({ ...form, radiusKm: event.target.value })}
                  className="flex-1 accent-[#751F2B]"
                />
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={form.radiusKm}
                  onChange={(event) => setForm({ ...form, radiusKm: event.target.value })}
                  className={`${inputClass} w-24`}
                />
              </div>
              <p className="text-[11px] text-[#3B2118]/55 mt-1">
                Customers within this distance from the centre are serviceable.
              </p>
            </div>

            <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-[#3B2118]">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                className="w-4 h-4 accent-[#751F2B]"
              />
              Accepting deliveries in this area
            </label>
          </div>

          {error !== '' && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white px-6 py-3 rounded-full font-bold text-sm"
            >
              <Check className="w-4 h-4" />
              {saving ? 'Saving...' : form.id === null ? 'Add area' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="w-full sm:w-auto px-6 py-3 rounded-full font-semibold text-sm text-[#3B2118] bg-[#FFF8EF] border border-[#EADCCB] hover:bg-[#EADCCB]/60"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#EADCCB] divide-y divide-[#EADCCB]/70">
        {areas.length === 0 && !formOpen && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            No delivery areas yet — click "Add area" to create your first one.
          </p>
        )}

        {areas.map((area) => (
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
                <p className="font-semibold text-sm text-[#3B2118] truncate">{area.name}</p>
                <p className="text-[11px] text-[#3B2118]/55">
                  {area.radiusKm} km radius · {area.latitude.toFixed(4)}, {area.longitude.toFixed(4)}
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
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${area.isActive ? 'bg-emerald-500' : 'bg-[#3B2118]/30'}`}
                />
                {area.isActive ? 'Active' : 'Paused'}
              </button>
              <button
                type="button"
                onClick={() => openEdit(area)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-[#751F2B] hover:bg-[#FFF8EF]"
                aria-label={`Edit ${area.name}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(area)}
                className="p-2 rounded-full text-[#3B2118]/70 hover:text-red-600 hover:bg-red-50"
                aria-label={`Delete ${area.name}`}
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
