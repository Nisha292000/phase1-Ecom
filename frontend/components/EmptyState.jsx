'use client';

import React from 'react';
import Link from 'next/link';
import { Package } from 'lucide-react';

/**
 * Common EmptyState component for 0 search results, empty categories,
 * or empty collections.
 */
export default function EmptyState({
  icon: Icon = Package,
  title = 'No items found',
  description = 'There are currently no items available to display.',
  actionLabel,
  actionHref,
  onAction,
  actionComponent,
  className = '',
}) {
  return (
    <div
      className={`text-center py-16 sm:py-20 bg-white rounded-3xl border border-slate-200 p-8 ${className}`}
    >
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4 shadow-xs">
        {React.isValidElement(Icon) ? (
          Icon
        ) : (
          <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
        )}
      </div>

      <h3 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
        {title}
      </h3>

      {description && (
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mt-1.5 mb-6">
          {description}
        </p>
      )}

      {actionComponent ? (
        actionComponent
      ) : actionHref ? (
        <Link
          href={actionHref}
          className="inline-flex items-center px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0066FF] hover:bg-[#0052cc] text-white transition-all shadow-sm active:scale-95 cursor-pointer"
        >
          {actionLabel || 'View All'}
        </Link>
      ) : onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0066FF] hover:bg-[#0052cc] text-white transition-all shadow-sm active:scale-95 cursor-pointer"
        >
          {actionLabel || 'Retry'}
        </button>
      ) : null}
    </div>
  );
}
