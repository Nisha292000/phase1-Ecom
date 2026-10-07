import React from 'react';
import {
  fetchCategories,
  fetchStoreSettings,
  fetchBanners,
  fetchSpecialSections,
} from '../lib/api';
import HeroSlider from '../components/HeroSlider';
import USPBar from '../components/USPBar';
import ShopByCategory from '../components/ShopByCategory';
import MiddleBanners from '../components/MiddleBanners';
import SpecialSectionRenderer from '../components/SpecialSectionRenderer';
import BottomBanners from '../components/BottomBanners';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const [categories, settings, banners, specialSections] = await Promise.all([
    fetchCategories(),
    fetchStoreSettings(),
    fetchBanners(),
    fetchSpecialSections(),
  ]);

  const topBanners = (banners || []).filter((b) => b.location === 'top' && b.isActive !== false);
  const heroBanner = topBanners[0];
  const heroWebp = heroBanner?.image?.endsWith('.png')
    ? heroBanner.image.replace(/\.png$/, '.webp')
    : heroBanner?.image?.endsWith('.jpg') || heroBanner?.image?.endsWith('.jpeg')
    ? heroBanner.image.replace(/\.jpe?g$/, '.webp')
    : heroBanner?.image;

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
      {/* 1. Top Banner Hero Slider (Pure Creative Images - Carousel) */}
      {topBanners && topBanners.length > 0 && <HeroSlider banners={banners} />}

      {/* 2. USP Trust Badges Bar (Admin Managed - Max 5 Items) */}
      <USPBar uspItems={settings?.uspItems} />

      {/* 3. Shop by Category (Horizontal Grid Matching Reference Image) */}
      <ShopByCategory categories={categories} />

      {/* 4. Middle Banners (50% - 50% Responsive Split, Pure Creative Images) */}
      <MiddleBanners banners={banners} />

      {/* 5. Special Sections (e.g., "Today's Best Deals" with Max Products Limit & Sequence) */}
      {specialSections && specialSections.length > 0 ? (
        specialSections.map((section) => (
          <SpecialSectionRenderer
            key={section._id}
            section={section}
            settings={settings}
          />
        ))
      ) : null}

      {/* 6. Bottom Banners (60% - 40% Responsive Split, Pure Creative Images) */}
      <BottomBanners banners={banners} />
    </div>
  );
}
