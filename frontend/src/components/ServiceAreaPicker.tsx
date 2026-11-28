import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import type { ServiceArea } from '../admin/api';

interface ServiceAreaPickerProps {
  /** Active service areas, already sorted by the API. */
  areas: ServiceArea[];
  /** Selected service-area id as a string ('' when nothing is picked yet). */
  value: string;
  onChange: (serviceAreaId: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  placeholder?: string;
  inputId?: string;
}

/** "Locality - Pincode", the format used in the dropdown, the summary and the WhatsApp order. */
const serviceAreaLabel = (area: ServiceArea): string => `${area.locality} - ${area.pincode}`;

/**
 * Searchable, accessible single-select for delivery service areas.
 * Type to filter by locality or pincode; ↑/↓ to move, Enter to pick, Esc to close.
 */
export const ServiceAreaPicker: React.FC<ServiceAreaPickerProps> = ({
  areas,
  value,
  onChange,
  disabled = false,
  hasError = false,
  placeholder = 'Search your locality or pincode',
  inputId = 'service-area-picker',
}) => {
  const selected = areas.find((area) => String(area.id) === value) ?? null;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return areas;
    return areas.filter(
      (area) =>
        area.locality.toLowerCase().includes(term) || area.pincode.toLowerCase().includes(term)
    );
  }, [areas, query]);

  // Keep the highlight inside the (filtered) list at all times — a stale index would make the
  // arrow keys look dead and Enter would do nothing.
  const activeIndex = results.length === 0 ? -1 : Math.min(Math.max(highlighted, 0), results.length - 1);

  // Opening always highlights the current selection, otherwise the first row.
  const openMenu = () => {
    const selectedIndex = results.findIndex((area) => String(area.id) === value);
    setHighlighted(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  // Close the menu when clicking anywhere outside the combobox.
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  // Arrow keys move the highlight — keep the highlighted row visible inside the scrollable list.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const pick = (area: ServiceArea) => {
    onChange(String(area.id));
    setQuery('');
    setOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();

      if (!open) {
        openMenu();
        return;
      }
      if (results.length === 0) return;

      const delta = event.key === 'ArrowDown' ? 1 : -1;
      const start = activeIndex < 0 ? 0 : activeIndex;
      setHighlighted((start + delta + results.length) % results.length);
      return;
    }

    if (event.key === 'Home' || event.key === 'End') {
      if (!open || results.length === 0) return;
      event.preventDefault();
      setHighlighted(event.key === 'Home' ? 0 : results.length - 1);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      if (!open) {
        openMenu();
      } else if (activeIndex >= 0) {
        pick(results[activeIndex]);
      }
      return;
    }

    if (event.key === 'Escape') {
      setOpen(false);
      setQuery('');
      return;
    }

    if (event.key === 'Tab') {
      setOpen(false);
      setQuery('');
    }
  };

  const inputValue = open ? query : selected ? serviceAreaLabel(selected) : '';
  const listId = `${inputId}-listbox`;
  const activeOptionId =
    open && activeIndex >= 0 ? `${inputId}-option-${results[activeIndex].id}` : undefined;

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3B2118]/40"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-invalid={hasError}
          autoComplete="off"
          disabled={disabled}
          value={inputValue}
          placeholder={placeholder}
          onFocus={openMenu}
          onClick={openMenu}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            setOpen(true);
            setHighlighted(0);
            // Editing the text invalidates a previous pick until a new option is chosen.
            if (selected && next !== serviceAreaLabel(selected)) onChange('');
          }}
          onKeyDown={handleKeyDown}
          className={`w-full bg-[#FFF8EF]/50 border rounded-xl pl-10 pr-10 py-3 text-base sm:text-sm text-[#3B2118] placeholder:text-[#3B2118]/40 focus:outline-none focus:ring-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
            hasError
              ? 'border-red-500 focus:ring-red-200'
              : 'border-[#EADCCB] focus:border-[#C89555] focus:ring-[#C89555]/20'
          }`}
        />
        <ChevronDown
          className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3B2118]/50 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </div>

      {open && !disabled && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Delivery localities"
          ref={listRef}
          className="absolute z-30 mt-1.5 w-full max-h-64 overflow-y-auto bg-white border border-[#EADCCB] rounded-xl shadow-lg divide-y divide-[#EADCCB]/50"
        >
          {results.length === 0 && (
            <li className="px-4 py-3 text-xs text-[#3B2118]/60">
              No locality matches “{query.trim()}”. Try another spelling or the pincode.
            </li>
          )}

          {results.map((area, index) => {
            const isSelected = String(area.id) === value;
            return (
              <li key={area.id} role="none">
                <button
                  type="button"
                  id={`${inputId}-option-${area.id}`}
                  role="option"
                  data-index={index}
                  data-active={index === activeIndex}
                  aria-selected={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => pick(area)}
                  onMouseEnter={() => setHighlighted(index)}
                  className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between gap-3 ${
                    index === activeIndex ? 'bg-[#FFF8EF]' : 'bg-white'
                  } ${isSelected ? 'font-bold text-[#751F2B]' : 'text-[#3B2118]'}`}
                >
                  <span className="truncate">{serviceAreaLabel(area)}</span>
                  {isSelected && <Check className="w-4 h-4 shrink-0 text-[#751F2B]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
