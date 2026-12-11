import React from 'react';

/**
 * Common Badge / Pill component for tags, discounts, and statuses.
 */
export default function Badge({
  variant = 'neutral', // 'discount' | 'success' | 'danger' | 'brand' | 'warning' | 'neutral' | 'discount-solid'
  size = 'sm', // 'xs' | 'sm' | 'md'
  className = '',
  children,
  ...props
}) {
  const variantClasses = {
    discount: 'bg-rose-50 text-rose-600 font-bold',
    'discount-solid': 'bg-rose-600 text-white font-black shadow-md',
    success: 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-100',
    danger: 'bg-rose-50 text-rose-700 font-bold border border-rose-100',
    brand: 'bg-blue-50 text-blue-600 font-bold border border-blue-100',
    warning: 'bg-amber-50 text-amber-700 font-bold border border-amber-100',
    neutral: 'bg-slate-100 text-slate-700 font-medium border border-slate-200',
  };

  const hasCustomPy = /\bpy-/.test(className);
  const sizeClasses = {
    xs: `text-[10px] px-1.5 ${hasCustomPy ? '' : 'py-0.5'} rounded-md`,
    sm: `text-xs px-2 ${hasCustomPy ? '' : 'py-0.5'} rounded-lg`,
    md: `text-xs sm:text-sm px-2.5 ${hasCustomPy ? '' : 'py-1'} rounded-xl`,
  };

  const selectedVariant = variantClasses[variant] || variantClasses.neutral;
  const selectedSize = sizeClasses[size] || sizeClasses.sm;

  return (
    <span
      className={`inline-flex items-center gap-1 leading-none ${selectedVariant} ${selectedSize} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
