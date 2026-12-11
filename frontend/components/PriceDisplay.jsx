import React from 'react';
import Badge from './Badge';

/**
 * Common PriceDisplay component for consistent Indian currency formatting,
 * strikethrough original prices, and optional savings/discount badges.
 */
export default function PriceDisplay({
  price = 0,
  originalPrice = 0,
  size = 'card', // 'card' | 'pdp' | 'sm' | 'md' | 'lg'
  showSavings = false,
  showDiscountPercent = false,
  className = '',
}) {
  const numPrice = Number(price) || 0;
  const numOriginal = Number(originalPrice) || 0;
  const hasDiscount = numOriginal > numPrice;
  const savings = hasDiscount ? numOriginal - numPrice : 0;
  const discountPercent = hasDiscount ? Math.round((savings / numOriginal) * 100) : 0;

  const sizeConfigs = {
    card: {
      container: 'items-baseline gap-1.5',
      price: 'font-extrabold text-xs sm:text-sm md:text-[15px] text-[#0F172A] tracking-tight',
      original: 'text-[10px] sm:text-[11px] text-slate-400 line-through',
    },
    'card-blue': {
      container: 'items-baseline gap-1 sm:gap-1.5',
      price: 'text-xs sm:text-sm md:text-base font-bold text-[var(--theme-primary)]',
      original: 'text-[10px] sm:text-xs text-slate-400 line-through font-normal',
      originalFirst: true,
    },
    pdp: {
      container: 'items-center gap-1.5 sm:gap-2',
      price: 'text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight',
      original: 'text-xs sm:text-sm text-slate-400 line-through',
    },
    sm: {
      container: 'items-baseline gap-1',
      price: 'text-xs font-bold text-slate-900',
      original: 'text-[10px] text-slate-400 line-through',
    },
    md: {
      container: 'items-baseline gap-2',
      price: 'text-sm sm:text-base font-bold text-slate-900',
      original: 'text-xs text-slate-400 line-through',
    },
    lg: {
      container: 'items-baseline gap-2.5',
      price: 'text-lg sm:text-xl font-extrabold text-slate-900',
      original: 'text-sm text-slate-400 line-through',
    },
  };

  const config = sizeConfigs[size] || sizeConfigs.card;
  const originalFirst = Boolean(config.originalFirst);

  const priceElement = (
    <span key="price" className={config.price}>
      ₹{numPrice.toLocaleString('en-IN')}
    </span>
  );

  const originalElement = hasDiscount ? (
    <span key="original" className={config.original}>
      ₹{numOriginal.toLocaleString('en-IN')}
    </span>
  ) : null;

  return (
    <div className={`flex flex-wrap ${config.container} ${className}`}>
      {originalFirst ? (
        <>
          {originalElement}
          {priceElement}
        </>
      ) : (
        <>
          {priceElement}
          {originalElement}
        </>
      )}

      {hasDiscount && showSavings && (
        <Badge variant="success" size="xs" className="bg-emerald-100 text-emerald-800 font-bold text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 whitespace-nowrap">
          Save ₹{savings.toLocaleString('en-IN')} ({discountPercent}% OFF)
        </Badge>
      )}

      {hasDiscount && showDiscountPercent && !showSavings && (
        <Badge variant="discount" size="xs" className="font-bold">
          {discountPercent}% OFF
        </Badge>
      )}
    </div>
  );
}
