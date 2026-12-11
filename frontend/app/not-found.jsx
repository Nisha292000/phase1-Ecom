import React from 'react';
import Link from 'next/link';
import { PackageSearch, ArrowLeft, Home } from 'lucide-react';
import Container from '../components/Container';

export const metadata = {
  title: 'Page or Product Not Found',
};

export default function NotFound() {
  return (
    <Container className="py-8 sm:py-12 text-center">
      <div className="max-w-md mx-auto flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--theme-primary-subtle)] text-[var(--theme-primary)] flex items-center justify-center mb-4 shadow-inner">
          <PackageSearch className="w-8 h-8 stroke-[1.75]" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-primary)] bg-[var(--theme-primary-subtle)] px-3 py-1 rounded-full mb-2.5">
          404 Not Found
        </span>
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-[#0B1528] tracking-tight mb-2">
          Item or Page Unavailable
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
          The product or page you are looking for might have been removed, renamed, or is temporarily unavailable.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0066FF] hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Products</span>
          </Link>
        </div>
      </div>
    </Container>
  );
}
