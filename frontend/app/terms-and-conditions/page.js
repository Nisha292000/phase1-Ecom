import React from 'react';
import Link from 'next/link';
import { FileCheck, EyeOff } from 'lucide-react';
import { fetchPageContent, fetchStoreSettings } from '../../lib/api';
import PolicyPageLayout from '../../components/PolicyPageLayout';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata() {
  const page = await fetchPageContent('terms-and-conditions');
  return {
    title: page?.title || 'Terms & Conditions',
    description: page?.subtitle || 'Understand our terms of service and order delivery policies.',
  };
}

export default async function TermsAndConditionsPage() {
  const [page, settings] = await Promise.all([
    fetchPageContent('terms-and-conditions'),
    fetchStoreSettings(),
  ]);

  const storeName = settings?.storeName || 'DeopersIndia';
  const title = page?.title || 'Terms & Conditions';
  const subtitle = page?.subtitle || `Effective for all purchases and orders made on ${storeName}`;
  const badgeText = page?.badgeText || 'Transparent Buying Terms';
  const content = page?.content?.trim();
  const isActive = page ? page.isActive !== false : true;

  return (
    <PolicyPageLayout
      badgeIcon={FileCheck}
      badgeText={badgeText}
      title={title}
      subtitle={subtitle}
    >
      {!isActive ? (
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-dashed border-amber-300 bg-amber-50/40 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
            <EyeOff className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">{title} Temporarily Inactive</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              This page has been temporarily unpublished or disabled by the store administration. Please check back later or contact customer support for assistance.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs"
            >
              Return to Store
            </Link>
          </div>
        </div>
      ) : content ? (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-line shadow-xs">
          {content}
        </div>
      ) : (
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
            <FileCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Terms & Conditions Under Update</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Our terms of service and buying agreements are being configured. The updated terms will be published directly from the store admin panel.
          </p>
        </div>
      )}
    </PolicyPageLayout>
  );
}
