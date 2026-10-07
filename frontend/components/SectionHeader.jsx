'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/**
 * Common Heading typography component
 * Handles responsive font-size across all viewports (mobile, tablet, desktop)
 */
export function Heading({
  as: Tag = 'h2',
  size = 'section', // 'section' | 'page' | 'product' | 'subheading'
  className = '',
  children,
  ...props
}) {
  const sizeClasses = {
    // Standard section heading: used in Shop by Category, Special Section, Related Products
    section: 'text-base sm:text-lg md:text-xl font-bold text-[#0B1528] tracking-tight',
    // Page level main heading: used in /products, /section/[slug]
    page: 'text-lg sm:text-xl md:text-2xl font-bold text-[#0B1528] tracking-tight',
    // Main PDP product title: responsive across mobile, tablet, and desktop
    product: 'text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-snug',
    // Subheading or secondary title
    subheading: 'text-base sm:text-lg font-bold text-slate-900',
  };

  const selectedSize = sizeClasses[size] || sizeClasses.section;

  return (
    <Tag className={`${selectedSize} ${className}`} {...props}>
      {children}
    </Tag>
  );
}

/**
 * Common SectionHeader component
 * Standardizes section headers across Homepage, PDP, and collections
 */
export default function SectionHeader({
  title,
  subtitle,
  icon,
  iconBg = 'bg-rose-50 text-rose-600',
  viewAllHref,
  viewAllText = 'View All',
  rightAction,
  as = 'h2',
  size = 'section',
  className = '',
  children,
}) {
  return (
    <div className={`flex items-center justify-between mb-2 sm:mb-2.5 ${className}`}>
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        {icon && (
          <span className={`p-1 sm:p-1.5 rounded-lg shrink-0 ${iconBg}`}>
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {title && (
            <Heading as={as} size={size}>
              {title}
            </Heading>
          )}
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium line-clamp-1">
              {subtitle}
            </p>
          )}
          {children}
        </div>
      </div>

      {rightAction ? (
        rightAction
      ) : viewAllHref ? (
        <Link
          href={viewAllHref}
          className="text-[11px] sm:text-xs font-semibold text-[#0066FF] hover:text-[#0052cc] flex items-center gap-1 group transition-colors shrink-0"
        >
          <span>{viewAllText}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      ) : null}
    </div>
  );
}
