import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Flame, ArrowLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { Heading } from '@/components/SectionHeader';
import Container from '@/components/Container';
import Breadcrumb from '@/components/Breadcrumb';
import Badge from '@/components/Badge';
import EmptyState from '@/components/EmptyState';

import { fetchSpecialSectionBySlug, fetchStoreSettings } from '../../../lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const section = await fetchSpecialSectionBySlug(slug);
  if (!section) return { title: 'Special Offers | DeopersIndia' };

  return {
    title: `${section.title} - Exclusive Deals | DeopersIndia`,
    description: section.subtitle || 'Browse all curated discount deals and order directly via WhatsApp.',
  };
}

export default async function SpecialSectionPage({ params }) {
  const { slug } = await params;
  const [section, settings] = await Promise.all([
    fetchSpecialSectionBySlug(slug),
    fetchStoreSettings(),
  ]);

  if (!section) {
    notFound();
  }

  const whatsappNum = settings?.whatsappNumber || '919876543210';
  const cleanPhone = whatsappNum.replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen bg-white py-4 sm:py-6">
      <Container>
        {/* Breadcrumb Navigation */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Special Deals' },
            { label: section.title },
          ]}
          className="mb-3 sm:mb-4"
        />

        {/* Section Header Card */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs mb-5 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 sm:p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6 fill-rose-500 text-rose-500" />
              </div>
              <div>
                <Heading as="h1" size="page">
                  {section.title}
                </Heading>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  {section.subtitle || 'All featured discount items with immediate WhatsApp & phone ordering.'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="brand" size="md">
                    {section.items?.length || 0} Deals Available
                  </Badge>
                  <span className="text-xs text-slate-400">
                    • Sorted by handpicked sequence
                  </span>
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:text-[#0066FF] hover:border-blue-300 font-semibold text-xs sm:text-sm transition-all shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>

        {/* Products Grid (All Products in Curated Sequence Order) */}
        {(!section.items || section.items.length === 0) ? (
          <EmptyState
            title="No Deals Currently Active"
            description="No products are currently active in this special section. Check back soon for exciting deals!"
            actionLabel="Browse All Products"
            actionHref="/"
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {section.items.map((item, index) => {
              const product = item.product;
              if (!product) return null;

              return (
                <ProductCard
                  key={product._id || index}
                  product={product}
                  whatsappNumber={cleanPhone}
                />
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}
