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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: title },
        ]}
      />

      {/* Page Header */}
      <div className="border-b border-slate-200 pb-6 sm:pb-8">
        {badgeText && (
          <Badge variant="brand" size="md" className="mb-3 font-bold">
            {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5" />}
            <span>{badgeText}</span>
          </Badge>
        )}

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
          {title}
        </h1>

        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            {subtitle}
          </p>
        )}
      </div>

      {/* Dynamic Admin-Managed Content OR Default Structured Sections */}
      {customContent?.trim() ? (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-4 shadow-xs">
          {customContent}
        </div>
      ) : (
        <div className="space-y-6 sm:space-y-8 text-sm text-slate-700 leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}
