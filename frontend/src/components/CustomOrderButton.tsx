import React from 'react';
import { Sparkles } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

interface CustomOrderButtonProps {
  label?: string;
  /** Optional text pre-filled into the form's "Theme, Color Scheme & Design Ideas" field. */
  note?: string;
  variant?: 'gold' | 'outline' | 'dark' | 'whatsapp';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

const VARIANTS: Record<NonNullable<CustomOrderButtonProps['variant']>, string> = {
  gold: 'bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] shadow-md hover:shadow-lg',
  outline: 'bg-white border border-[#C89555] text-[#751F2B] hover:bg-[#C89555]/10',
  dark: 'bg-[#3B2118] hover:bg-[#543125] text-white shadow-md hover:shadow-lg',
  whatsapp: 'bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-md hover:shadow-lg',
};

/**
 * Single entry point for "custom order" call-to-actions across the site.
 * Opens the shared custom cake form (`CustomCakeModal`) with optional pre-filled design notes.
 */
export const CustomOrderButton: React.FC<CustomOrderButtonProps> = ({
  label = 'Start a Custom Order',
  note = '',
  variant = 'gold',
  size = 'md',
  fullWidth = false,
  className = '',
}) => {
  const { openCustomOrder } = useBakery();

  return (
    <button
      type="button"
      onClick={() => openCustomOrder(note)}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all ${
        size === 'sm' ? 'px-4 py-2 text-[11px]' : 'px-5 py-3 text-xs sm:text-sm'
      } ${VARIANTS[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      <Sparkles className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};
