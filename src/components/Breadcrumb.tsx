import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from '../router/Router';

interface BreadcrumbProps {
  current: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ current }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-[#3B2118]/60 hover:text-[#751F2B] transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#C89555]" />
        <span className="text-[#3B2118]" aria-current="page">
          {current}
        </span>
      </nav>
    </div>
  );
};
