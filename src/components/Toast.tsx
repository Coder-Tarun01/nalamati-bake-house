import React from 'react';
import { Sparkles } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

export const Toast: React.FC = () => {
  const { toast } = useBakery();

  if (!toast) return null;

  return (
    <div className="fixed top-36 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
      <div className="bg-[#3B2118] text-[#FFF8EF] px-5 py-3 rounded-full shadow-2xl border border-[#C89555]/40 flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
        <Sparkles className="w-4 h-4 text-[#C89555]" />
        <span>{toast}</span>
      </div>
    </div>
  );
};
