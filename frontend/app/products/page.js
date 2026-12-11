import React from 'react';
import Link from 'next/link';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { fetchProducts, fetchCategories, fetchStoreSettings } from '../../lib/api';
import ProductCard from '../../components/ProductCard';
import SectionHeader from '../../components/SectionHeader';
import Container from '../../components/Container';
import EmptyState from '../../components/EmptyState';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'All Products & Collections | Bharat Wholesale',
  description: 'Browse genuine products with custom size, color, and volume variants.',
};

export default async function ProductsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const categoryParam = resolvedParams?.category || '';
  const subcategoryParam = resolvedParams?.subcategory || '';
  const searchParam = resolvedParams?.q || '';
  const sortParam = resolvedParams?.sort || 'newest';
  const isFeaturedParam = resolvedParams?.featured || '';
  const limitParam = resolvedParams?.limit || '500';

  // Build query string
  const queryParts = [];
  if (categoryParam) queryParts.push(`category=${encodeURIComponent(categoryParam)}`);
  if (subcategoryParam) queryParts.push(`subcategory=${encodeURIComponent(subcategoryParam)}`);
  if (searchParam) queryParts.push(`q=${encodeURIComponent(searchParam)}`);
  if (sortParam) queryParts.push(`sort=${encodeURIComponent(sortParam)}`);
  if (isFeaturedParam) queryParts.push(`isFeatured=true`);
  if (limitParam) queryParts.push(`limit=${encodeURIComponent(limitParam)}`);

  const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';

  const [productsRes, categories, settings] = await Promise.all([
    fetchProducts(queryString),
    fetchCategories(),
    fetchStoreSettings(),
  ]);

  const products = productsRes?.data || [];
  const total = productsRes?.total || 0;

  const activeCategory = categories.find((c) => c.slug === categoryParam);

  let pageTitle = 'All Products & Collections';
  if (searchParam) {
    pageTitle = `Search results for "${searchParam}"`;
  } else if (activeCategory && subcategoryParam) {
    pageTitle = `${activeCategory.name} › ${subcategoryParam}`;
  } else if (activeCategory) {
    pageTitle = activeCategory.name;
  } else if (subcategoryParam) {
    pageTitle = subcategoryParam;
  }

  return (
    <Container className="py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Page Header */}
      <SectionHeader
        as="h1"
        size="page"
        title={pageTitle}
        subtitle={`Showing ${products.length} of ${total} available items with fast doorstep delivery.`}
        className="border-b border-slate-200 pb-3 sm:pb-4"
      />

      {/* Subcategory Pills Bar (if current category has subcategories) */}
      {activeCategory?.subcategories && activeCategory.subcategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mt-2 scrollbar-none">
          <Link
            href={`/products?category=${activeCategory.slug}`}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              !subcategoryParam
                ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All {activeCategory.name}
          </Link>
          {activeCategory.subcategories.map((sub, idx) => {
            const subName = typeof sub === 'string' ? sub : sub.name;
            const isSelected = subcategoryParam.toLowerCase() === subName.toLowerCase();
            return (
              <Link
                key={idx}
                href={`/products?category=${activeCategory.slug}&subcategory=${encodeURIComponent(subName)}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {subName}
              </Link>
            );
          })}
        </div>
      )}

      {/* Main Grid or Empty State (Matching Homepage 6-Column Compact Grid) */}
      {products.length === 0 ? (
        <EmptyState
          icon="filter"
          title="No Products Found"
          description="We couldn't find any products matching your selected filter or search query."
          actionLabel="Clear Filters & View All"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      )}
    </Container>
  );
}
