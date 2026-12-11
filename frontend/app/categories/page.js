import React from 'react';
import Link from 'next/link';
import {
  Car,
  Shield,
  Smartphone,
  Lightbulb,
  Sparkles,
  ShieldAlert,
  Layers,
  ChevronRight,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react';
import { fetchCategories, fetchStoreSettings } from '../../lib/api';
import Container from '../../components/Container';
import SectionHeader from '../../components/SectionHeader';
import CommonImage from '../../components/CommonImage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'All Categories & Collections | Bharat Wholesale',
  description: 'Explore all automotive categories and genuine car accessories collections.',
};

const CATEGORY_ICONS = {
  'interior-accessories': Car,
  'exterior-accessories': Shield,
  'car-electronics-gadgets': Smartphone,
  'lights-lighting': Lightbulb,
  'car-care-cleaning': Sparkles,
  'safety-emergency': ShieldAlert,
};

export default async function CategoriesPage() {
  const [categories, settings] = await Promise.all([
    fetchCategories(),
    fetchStoreSettings(),
  ]);

  return (
    <Container className="py-4 sm:py-6 space-y-5 sm:space-y-6">
      {/* Page Header */}
      <SectionHeader
        as="h1"
        size="page"
        title="All Categories & Collections"
        subtitle="Explore our comprehensive range of car accessories, styling upgrades, and safety essentials."
        className="border-b border-slate-200 pb-3 sm:pb-4"
      />

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {(categories || []).map((cat) => {
          const FallbackIcon = CATEGORY_ICONS[cat.slug] || Layers;
          const subcategories = Array.isArray(cat.subcategories) ? cat.subcategories : [];

          return (
            <div
              key={cat._id || cat.slug}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-[var(--theme-primary)] transition-all duration-300 overflow-hidden flex flex-col"
            >
              {/* Category Top Banner / Image Header */}
              <div className="p-4 sm:p-5 flex items-center gap-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                {/* Circular / Rounded Image Container */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-slate-200 group-hover:border-[var(--theme-primary)] shrink-0 overflow-hidden bg-white shadow-2xs flex items-center justify-center p-1.5 transition-colors">
                  {cat.image ? (
                    <CommonImage
                      src={cat.image}
                      alt={cat.name}
                      wrapperClassName="w-full h-full rounded-full"
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                      objectFit="contain"
                    />
                  ) : (
                    <FallbackIcon className="w-8 h-8 sm:w-10 sm:h-10 text-slate-600 group-hover:text-[var(--theme-primary)] transition-colors" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="block text-base sm:text-lg font-bold text-slate-900 group-hover:text-[var(--theme-primary)] transition-colors truncate"
                  >
                    {cat.name}
                  </Link>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {subcategories.length > 0 ? `${subcategories.length} Specialized Types` : 'Genuine Accessories'}
                  </p>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--theme-primary)] hover:underline mt-1"
                  >
                    <span>View all products</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Subcategories List / Chips */}
              {subcategories.length > 0 && (
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {subcategories.map((sub, idx) => {
                      const subName = typeof sub === 'string' ? sub : sub.name;
                      return (
                        <Link
                          key={idx}
                          href={`/products?category=${cat.slug}&subcategory=${encodeURIComponent(subName)}`}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100/90 text-slate-700 hover:bg-[var(--theme-primary)] hover:text-white transition-all select-none"
                        >
                          {subName}
                        </Link>
                      );
                    })}
                  </div>

                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="w-full py-2 px-3 rounded-lg border border-slate-200 hover:border-[var(--theme-primary)] hover:bg-[var(--theme-primary-subtle)] text-slate-700 hover:text-[var(--theme-primary)] text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-center"
                  >
                    <span>Explore {cat.name}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Container>
  );
}
