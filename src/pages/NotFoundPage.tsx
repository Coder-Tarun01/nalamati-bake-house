import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from '../router/Router';
import { ROUTES } from '../router/routes';

export const NotFoundPage: React.FC = () => {
  return (
    <section className="py-20 sm:py-28 bg-[#FFF8EF] text-center">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 bg-[#EADCCB]/50 px-3.5 py-1.5 rounded-full mb-5 text-xs font-bold text-[#751F2B] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#C89555]" />
          Fresh Out Of The Oven
        </div>

        <p className="font-serif-heading text-6xl sm:text-7xl font-bold text-[#C89555] mb-4">404</p>

        <h1 className="font-serif-heading text-2xl sm:text-4xl font-bold text-[#3B2118] mb-3">
          This page came out a little over-baked.
        </h1>

        <p className="text-sm sm:text-base text-[#3B2118]/75 leading-relaxed mb-8">
          The page you are looking for has moved or never existed. Let&apos;s get you back to something delicious.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {ROUTES.filter((route) => route.inNav).map((route) => (
            <Link
              key={route.path}
              to={route.path}
              className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] hover:text-[#751F2B] text-[#3B2118] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <span>{route.label}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
