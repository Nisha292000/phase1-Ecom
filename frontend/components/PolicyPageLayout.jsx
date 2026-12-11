import React from 'react';
import Breadcrumb from './Breadcrumb';
import Badge from './Badge';

/**
 * Common layout wrapper for legal and informational policy pages
 * (e.g., Privacy Policy, Terms & Conditions).
 */
export default function PolicyPageLayout({
  badgeIcon: BadgeIcon,
  badgeText,
  title,
  subtitle,
  customContent,
  children,
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: title },
        ]}
      />

      {/* Page Header */}
      <div className="border-b border-slate-200 pb-3 sm:pb-4">
        {badgeText && (
          <Badge variant="brand" size="md" className="mb-2 font-bold">
            {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5" />}
            <span>{badgeText}</span>
          </Badge>
        )}

        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-[#0B1528] tracking-tight">
          {title}
        </h1>

        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {/* Dynamic Admin-Managed Content OR Default Structured Sections */}
      {customContent?.trim() ? (
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-3 shadow-xs">
          {customContent}
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}
