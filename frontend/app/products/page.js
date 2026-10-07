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
  const searchParam = resolvedParams?.q || '';
  const sortParam = resolvedParams?.sort || 'newest';
  const isFeaturedParam = resolvedParams?.featured || '';

  // Build query string
  const queryParts = [];
  if (categoryParam) queryParts.push(`category=${encodeURIComponent(categoryParam)}`);
  if (searchParam) queryParts.push(`q=${encodeURIComponent(searchParam)}`);
  if (sortParam) queryParts.push(`sort=${encodeURIComponent(sortParam)}`);
  if (isFeaturedParam) queryParts.push(`isFeatured=true`);

  const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';

  const [productsRes, categories, settings] = await Promise.all([
    fetchProducts(queryString),
    fetchCategories(),
    fetchStoreSettings(),
  ]);

  const products = productsRes?.data || [];
  const total = productsRes?.total || 0;
  const whatsappNum = settings?.whatsappNumber || '919876543210';

  const activeCategory = categories.find((c) => c.slug === categoryParam);

  return (
    <Container className="py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Page Header */}
      <SectionHeader
        as="h1"
        size="page"
        title={
          searchParam
            ? `Search results for "${searchParam}"`
            : activeCategory
            ? activeCategory.name
            : 'All Products & Collections'
        }
        subtitle={`Showing ${products.length} of ${total} available items with direct wholesale & retail pricing.`}
        className="border-b border-slate-200 pb-3 sm:pb-4"
      />

      {/* Main Grid or Empty State (Matching Homepage 6-Column Compact Grid) */}
      {products.length === 0 ? (
        <EmptyState
          icon={Filter}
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
              whatsappNumber={whatsappNum}
            />
          ))}
        </div>
      )}
    </Container>
  );
}
