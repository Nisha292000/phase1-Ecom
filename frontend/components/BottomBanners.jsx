'use client';

import React from 'react';
import Link from 'next/link';
import CommonImage from './CommonImage';

function BannerImage({
  src,
  alt,
  className = 'w-full h-full object-cover object-center select-none',
}) {
  return (
    <CommonImage
      src={src}
      alt={alt}
      wrapperClassName="w-full h-full"
      className={className}
      objectFit="cover"
      fill={true}
    />
  );
}

/**
 * Promotional Dual Banners (Directly before Explore All Car Accessories)
 * 100% Dynamic from Admin / MongoDB
 * Displays 2 high-impact promotional banners side-by-side on desktop (50%-50%)
 * and swipeable cards on mobile with smooth automotive styling.
 */
export default function BottomBanners({ banners = [] }) {
  // Filter active banners designated for bottom/promo location
  let promoBanners = (banners || [])
    .filter((b) => b.location === 'bottom' && b.isActive !== false)
    .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));

  // Graceful fallback if no explicit "bottom" banners exist, pick available non-hero banners
  if (promoBanners.length === 0) {
    promoBanners = (banners || [])
      .filter((b) => b.location !== 'top' && b.isActive !== false)
      .slice(0, 2);
  }

  if (!promoBanners || promoBanners.length === 0) {
    return null;
  }

  // Exactly 2 dynamic banners
  const displayBanners = promoBanners.slice(0, 2);

  return (
    <section
      className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 my-4 sm:my-5"
      aria-label="Promotional Banners"
    >
      {/* Mobile View: Horizontal Swipeable Slider (< md) */}
      <div className="flex md:hidden overflow-x-auto snap-x snap-mandatory scrollbar-none gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {displayBanners.map((banner, idx) => (
          <div
            key={banner._id || idx}
            className="shrink-0 w-[86vw] sm:w-[75vw] snap-center rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs active:scale-[0.99] transition-transform group bg-slate-100"
          >
            <Link
              href={banner.redirectUrl || '/products'}
              className="block w-full relative aspect-[2.3/1] overflow-hidden"
              title={banner.title || `Promotional Banner ${idx + 1}`}
            >
              <BannerImage
                src={banner.image}
                alt={banner.title || `Promotional Banner ${idx + 1}`}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out select-none"
              />
            </Link>
          </div>
        ))}
      </div>

      {/* Desktop / Tablet View: Balanced 2-Column Equal Grid (>= md) */}
      <div
        className={`hidden md:grid ${
          displayBanners.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
        } gap-4 lg:gap-6 items-stretch`}
      >
        {displayBanners.map((banner, idx) => (
          <div
            key={banner._id || idx}
            className="rounded-2xl lg:rounded-3xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-[var(--theme-primary)]/40 transition-all duration-300 group bg-slate-100 flex"
          >
            <Link
              href={banner.redirectUrl || '/products'}
              className="block w-full h-full relative aspect-[2.4/1] lg:aspect-[2.5/1] overflow-hidden"
              title={banner.title || `Promotional Banner ${idx + 1}`}
            >
              <BannerImage
                src={banner.image}
                alt={banner.title || `Promotional Banner ${idx + 1}`}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out select-none"
              />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
