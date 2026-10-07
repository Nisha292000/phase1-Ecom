'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

/**
 * Common responsive Breadcrumb component for navigation trails across PDP,
 * category pages, and collections.
 */
export default function Breadcrumb({ items = [], className = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 text-xs font-medium text-slate-500 overflow-x-auto whitespace-nowrap scrollbar-none py-1 ${className}`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
            )}

            {isLast ? (
              <span
                className="text-slate-900 font-bold truncate max-w-[220px]"
                aria-current="page"
              >
                {item.label}
              </span>
            ) : item.href ? (
              <Link
                href={item.href}
                className="hover:text-blue-600 transition-colors shrink-0"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-slate-400 shrink-0">{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
