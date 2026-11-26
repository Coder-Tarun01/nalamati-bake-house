import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  /** Shared field styling from the parent panel. */
  className?: string;
}

/**
 * Password field with a show/hide eye button.
 * Toggles only the input `type`, so autofill and password managers keep working.
 */
export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  autoFocus,
  className = '',
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className={`${className} pr-12`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C89555] text-[#26140D] shadow-sm ring-1 ring-[#26140D]/25 hover:bg-[#B8843F] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A3A47] cursor-pointer transition-colors"
      >
        {visible ? (
          <EyeOff className="w-5 h-5" strokeWidth={2.25} />
        ) : (
          <Eye className="w-5 h-5" strokeWidth={2.25} />
        )}
      </button>
    </div>
  );
};
