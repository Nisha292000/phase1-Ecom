import React from 'react';
import Link from 'next/link';
import { Sparkles, Flame, ArrowRight, Tag } from 'lucide-react';
import {
  fetchCategories,
  fetchStoreSettings,
  fetchBanners,
  fetchSpecialSections,
  fetchProducts,
  fetchShoppableVideos,
} from '../lib/api';
import HeroSlider from '../components/HeroSlider';
import USPBar from '../components/USPBar';
import ShopByCategory from '../components/ShopByCategory';
import ShoppableVideosCarousel from '../components/ShoppableVideosCarousel';
import ProductSpotlightSlider from '../components/ProductSpotlightSlider';
import SpecialSectionRenderer from '../components/SpecialSectionRenderer';
import BottomBanners from '../components/BottomBanners';
import ProductCard from '../components/ProductCard';
import SectionHeader from '../components/SectionHeader';
import Container from '../components/Container';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const [categories, settings, banners, specialSections, productsRes, videos] = await Promise.all([
    fetchCategories(),
    fetchStoreSettings(),
    fetchBanners(),
    fetchSpecialSections(),
    fetchProducts('?limit=48&sort=-createdAt'),
    fetchShoppableVideos(),
  ]);

  const topBanners = (banners || []).filter((b) => b.location === 'top' && b.isActive !== false);
  const heroBanner = topBanners[0];
  const heroWebp = heroBanner?.image?.endsWith('.png')
    ? heroBanner.image.replace(/\.png$/, '.webp')
    : heroBanner?.image?.endsWith('.jpg') || heroBanner?.image?.endsWith('.jpeg')
    ? heroBanner.image.replace(/\.jpe?g$/, '.webp')
    : heroBanner?.image;

  // Active products list
  const allProducts = (productsRes?.data || []).filter((p) => p.isActive !== false);

  // Latest added products (top 12)
  const latestProducts = allProducts.slice(0, 12);

  // Remaining / full catalog products for exploration
  const exploreProducts = allProducts.slice(0, 24);

  return (
    <div className="min-h-screen bg-white pb-4 sm:pb-6">
      {heroWebp && topBanners.length > 0 && (
        <link
          rel="preload"
          as="image"
          href={heroWebp}
          type="image/webp"
          fetchPriority="high"
        />
      )}

      {/* 1. Top Hero Slider with Vehicle Filter Bar */}
      <HeroSlider banners={banners} categories={categories} />

      {/* 2. USP Trust Badges Bar (Admin Managed - Max 5 Items) */}
      <USPBar uspItems={settings?.uspItems} />

      {/* 3. Shop by Category (Horizontal Grid Matching Reference Image) */}
      <ShopByCategory categories={categories} settings={settings} />

      {/* 4. Shoppable Videos Reel Carousel (Dynamic from Admin) */}
      <ShoppableVideosCarousel videos={videos} />

      {/* 5. Latest Arrivals / New in Store Section */}
      {latestProducts.length > 0 && (
        <Container as="section" className="mt-4 sm:mt-5" aria-label="Latest Arrivals">
          <SectionHeader
            title="Latest Arrivals"
            subtitle="Explore our newly added genuine car accessories, gadgets & styling upgrades"
            icon={<Sparkles className="w-5 h-5 text-amber-500" />}
            iconBg="bg-amber-50 text-amber-600"
            viewAllHref="/products?sort=newest"
            viewAllText="View All Latest"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {latestProducts.map((product) => (
              <ProductCard
                key={`latest-${product._id || product.id}`}
                product={product}
              />
            ))}
          </div>
        </Container>
      )}

      {/* 6. Spotlight 1 Banner Scroller (Dynamic from Admin Banners / MongoDB - Auto Slider) */}
      <ProductSpotlightSlider banners={banners} location="spotlight-1" />

      {/* 7. Special Sections (e.g., Today's Best Deals, Smart Car Electronics, Interior Luxury, Car Care) */}
      {specialSections && specialSections.length > 0
        ? specialSections.map((section) => {
            const isInteriorLuxury =
              section.slug === 'interior-luxury-comfort' ||
              (section.title && section.title.toLowerCase().includes('interior luxury'));

            return (
              <React.Fragment key={section._id}>
                {/* Second Dynamic Spotlight Banner Slider (Directly above Interior Luxury & Comfort Section) */}
                {isInteriorLuxury && (
                  <ProductSpotlightSlider
                    banners={banners}
                    location="spotlight-2"
                    title="Interior Luxury & Comfort Spotlight"
                    badgeText="Luxury Auto Slide"
                    subtitle="Ergonomic leather seat styling, velvet neck support & ambient interior upgrades"
                  />
                )}
                <SpecialSectionRenderer
                  section={section}
                  settings={settings}
                />
              </React.Fragment>
            );
          })
        : null}

      {/* 7. Promotional Dual Banners (Directly before Explore All Car Accessories - 100% Dynamic) */}
      <BottomBanners banners={banners} />

      {/* 8. Explore All Car Accessories / Complete Catalog Section */}
      {exploreProducts.length > 0 && (
        <Container as="section" className="mt-4 sm:mt-5" aria-label="Explore All Car Accessories">
          <SectionHeader
            title="Explore All Car Accessories"
            subtitle="Browse certified interior, exterior, gadgets & car care products with pan-India delivery"
            icon={<Flame className="w-5 h-5 text-[var(--theme-primary)]" />}
            iconBg="bg-[var(--theme-primary-subtle)] text-[var(--theme-primary)]"
            viewAllHref="/products"
            viewAllText="Explore Catalog"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
            {exploreProducts.map((product) => (
              <ProductCard
                key={`explore-${product._id || product.id}`}
                product={product}
              />
            ))}
          </div>

          <div className="mt-5 sm:mt-6 flex justify-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-white font-extrabold text-sm rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              <span>View Full Catalog ({allProducts.length}+ Products)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Container>
      )}
    </div>
  );
}
