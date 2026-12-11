import React from 'react';
import { notFound } from 'next/navigation';
import { fetchProductBySlug, fetchStoreSettings, fetchProducts } from '../../../lib/api';
import ProductDetailClient from '../../../components/ProductDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug ? decodeURIComponent(resolvedParams.slug) : '';
  const product = await fetchProductBySlug(slug);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: `${product.title} | Bharat Wholesale`,
    description: product.shortDescription || product.description,
  };
}

export default async function ProductDetailPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug ? decodeURIComponent(resolvedParams.slug) : '';
  const [product, settings] = await Promise.all([
    fetchProductBySlug(slug),
    fetchStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  // Fetch related products (same category first, strictly 1 row / max 6 items)
  let relatedProducts = [];
  try {
    const categorySlug = product.category?.slug;
    if (categorySlug) {
      const catRes = await fetchProducts(`?category=${encodeURIComponent(categorySlug)}&limit=8`);
      relatedProducts = (catRes?.data || []).filter(
        (p) => String(p._id) !== String(product._id)
      );
    }

    // Fallback if fewer than 6 related products in same category
    if (relatedProducts.length < 6) {
      const fallbackRes = await fetchProducts('?limit=8');
      const fallbackItems = (fallbackRes?.data || []).filter(
        (p) =>
          String(p._id) !== String(product._id) &&
          !relatedProducts.some((r) => String(r._id) === String(p._id))
      );
      relatedProducts = [...relatedProducts, ...fallbackItems];
    }

    // Exactly 1 row on desktop (6 products)
    relatedProducts = relatedProducts.slice(0, 6);
  } catch (err) {
    console.error('Error fetching related products:', err);
    relatedProducts = [];
  }

  return (
    <ProductDetailClient
      product={product}
      settings={settings}
      relatedProducts={relatedProducts}
    />
  );
}
