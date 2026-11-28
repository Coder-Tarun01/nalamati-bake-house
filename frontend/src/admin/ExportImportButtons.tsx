import React, { useRef } from 'react';
import { Download, Upload } from 'lucide-react';

interface ExportImportButtonsProps {
  onExport: () => void;
  /** Called with the chosen file; the panel validates and imports it. */
  onImport: (file: File) => void | Promise<void>;
  disabled?: boolean;
}

/** Shared "Export / Import" toolbar used by every admin list tab. */
export const ExportImportButtons: React.FC<ExportImportButtonsProps> = ({
  onExport,
  onImport,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onExport}
        disabled={disabled}
        title="Download this list as a JSON backup"
        className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] disabled:opacity-50 text-[#3B2118] px-3.5 py-2.5 rounded-full text-xs font-bold transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        Export
      </button>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        title="Add rows from a JSON backup — existing entries are kept"
        className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] disabled:opacity-50 text-[#3B2118] px-3.5 py-2.5 rounded-full text-xs font-bold transition-colors"
      >
        <Upload className="w-3.5 h-3.5" />
        Import
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void onImport(file);
        }}
      />
    </div>
  );
};
