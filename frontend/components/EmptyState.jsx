import React from 'react';
import Link from 'next/link';
import {
  Package,
  Filter,
  Search,
  ShoppingBag,
  Heart,
  AlertCircle,
  Info,
} from 'lucide-react';

const ICON_MAP = {
  package: Package,
  filter: Filter,
  search: Search,
  cart: ShoppingBag,
  heart: Heart,
  alert: AlertCircle,
  info: Info,
};

/**
 * Common EmptyState component for 0 search results, empty categories,
 * or empty collections.
 * Works seamlessly in both Server Components and Client Components.
 */
export default function EmptyState({
  icon = 'package',
  title = 'No items found',
  description = 'There are currently no items available to display.',
  actionLabel,
  actionHref,
  onAction,
  actionComponent,
  className = '',
}) {
  let RenderIcon = Package;

  if (typeof icon === 'string' && ICON_MAP[icon.toLowerCase()]) {
    RenderIcon = ICON_MAP[icon.toLowerCase()];
  } else if (typeof icon === 'function' || (typeof icon === 'object' && icon !== null && !React.isValidElement(icon))) {
    RenderIcon = icon;
  }

  return (
    <div
      className={`text-center py-16 sm:py-20 bg-white rounded-3xl border border-slate-200 p-8 ${className}`}
    >
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4 shadow-xs">
        {React.isValidElement(icon) ? (
          icon
        ) : (
          <RenderIcon className="w-7 h-7 sm:w-8 sm:h-8" />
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
