import React from 'react';

/**
 * ButtonSpinner: Small spinner designed specifically for inside buttons during async actions
 */
export function ButtonSpinner({ size = 'sm', className = '', text = '' }) {
  const sizeMap = {
    xs: 'w-3.5 h-3.5 border-2',
    sm: 'w-4 h-4 border-2',
    md: 'w-5 h-5 border-[2.5px]',
    lg: 'w-6 h-6 border-3',
  };

  return (
    <span className={`inline-flex items-center justify-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`inline-block rounded-full animate-spin border-solid border-current border-r-transparent ${
          sizeMap[size] || sizeMap.sm
        }`}
      />
      {text && <span className="text-sm font-medium">{text}</span>}
      <span className="sr-only">Loading...</span>
    </span>
  );
}

/**
 * InlineLoader: Centered spinner for tab content or intermediate section states
 */
export function InlineLoader({ message = 'Loading...', size = 'md', className = '' }) {
  const sizeMap = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center py-10 px-4 text-center ${className}`}
    >
      <div
        className={`rounded-full animate-spin border-solid border-blue-600 border-r-transparent mb-3 ${
          sizeMap[size] || sizeMap.md
        }`}
      />
      {message && <p className="text-sm text-slate-500 font-medium">{message}</p>}
      <span className="sr-only">{message}</span>
    </div>
  );
}

/**
 * PageLoader: Fullscreen or container-filling glassmorphism loader
 */
export function PageLoader({
  title = 'DeopersIndia',
  message = 'Loading, please wait...',
  fullscreen = true,
}) {
  const containerStyle = fullscreen
    ? 'fixed inset-0 z-[99999] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md'
    : 'relative min-h-[300px] w-full bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={message}
      className={`${containerStyle} flex flex-col items-center justify-center p-6 transition-all duration-300 animate-in fade-in`}
    >
      <div className="flex flex-col items-center max-w-xs text-center">
        {/* Animated Brand Ring */}
        <div className="relative mb-5 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-blue-100 dark:border-blue-950 animate-pulse" />
          <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          <span className="absolute font-bold text-base text-blue-600">D</span>
        </div>

        {title && (
          <h3 className="text-base font-bold text-slate-800 dark:text-white tracking-tight mb-1">
            {title}
          </h3>
        )}
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
          {message}
        </p>
      </div>
    </div>
  );
}

/**
 * CardSkeleton: Pulse / shimmer skeleton for product cards, orders, and lists
 */
export function CardSkeleton({ type = 'product', count = 1, className = '' }) {
  const items = Array.from({ length: count });

  if (type === 'product') {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 ${className}`}>
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm overflow-hidden animate-pulse flex flex-col gap-3"
          >
            {/* Image Placeholder */}
            <div className="w-full aspect-square rounded-xl bg-slate-200" />
            {/* Title Line */}
            <div className="h-4 bg-slate-200 rounded-md w-3/4 mt-1" />
            <div className="h-3 bg-slate-100 rounded-md w-1/2" />
            {/* Price Line */}
            <div className="flex items-center justify-between pt-2 mt-auto">
              <div className="h-5 bg-slate-200 rounded-md w-20" />
              <div className="h-8 w-8 bg-slate-200 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'order') {
    return (
      <div className={`space-y-4 ${className}`}>
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm animate-pulse space-y-3"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="h-4 bg-slate-200 rounded w-28" />
              <div className="h-6 bg-slate-200 rounded-full w-20" />
            </div>
            <div className="flex gap-4 items-center">
              <div className="w-16 h-16 bg-slate-200 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/3" />
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <div className="h-4 bg-slate-200 rounded w-24" />
              <div className="h-8 bg-slate-200 rounded-lg w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Generic Row Skeleton
  return (
    <div className={`space-y-3 ${className}`}>
      {items.map((_, i) => (
        <div
          key={i}
          className="h-12 w-full bg-slate-100 rounded-xl animate-pulse"
        />
      ))}
    </div>
  );
}

export default {
  ButtonSpinner,
  InlineLoader,
  PageLoader,
  CardSkeleton,
};
