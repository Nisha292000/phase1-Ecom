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
      wrapperClassName="w-full h-full bg-transparent scale-[1.025] group-hover:scale-[1.05] transition-transform duration-500"
      className={className}
      objectFit="cover"
    />
  );
}

export default function MiddleBanners({ banners = [] }) {
  const middleBanners = banners
    .filter((b) => b.location === 'middle' && b.isActive !== false)
    .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));

  if (!middleBanners || middleBanners.length === 0) {
    return null;
  }

  // 1. Layout: 1 main left banner + 2 stacked right banners
  if (middleBanners.length >= 3) {
    const leftBanner = middleBanners[0];
    const rightTopBanner = middleBanners[1];
    const rightBottomBanner = middleBanners[2];

    return (
      <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-3.5 sm:mt-4" aria-label="Featured Offers">
        {/* Mobile View: Horizontal Swipeable Slider (< md) */}
        <div className="flex md:hidden overflow-x-auto snap-x snap-mandatory scrollbar-none gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {middleBanners.map((banner, idx) => (
            <div
              key={banner._id || idx}
              className="shrink-0 w-[86vw] sm:w-[75vw] snap-center overflow-hidden rounded-2xl shadow-xs group"
            >
              <Link
                href={banner.redirectUrl || '/products'}
                className="block w-full relative aspect-[2.4/1] overflow-hidden"
                title={banner.title || `Offer Banner ${idx + 1}`}
              >
                <BannerImage
                  src={banner.image}
                  alt={banner.title || `Featured Offer ${idx + 1}`}
                />
              </Link>
            </div>
          ))}
        </div>

        {/* Desktop View: Compact balanced 2-column Grid (>= md) */}
        <div className="hidden md:grid md:grid-cols-12 gap-3 sm:gap-4 items-stretch md:h-[290px] lg:h-[360px] xl:h-[420px]">
          {/* Left Column: Main Banner */}
          <div className="md:col-span-6 h-full min-h-0 flex">
            <div className="w-full h-full overflow-hidden rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 group flex">
              <Link
                href={leftBanner.redirectUrl || '/products'}
                className="relative block w-full h-full overflow-hidden"
                title={leftBanner.title || 'Featured Offer'}
              >
                <BannerImage
                  src={leftBanner.image}
                  alt={leftBanner.title || 'Featured Offer'}
                />
              </Link>
            </div>
          </div>

          {/* Right Column: 2 Stacked Smaller Banners */}
          <div className="md:col-span-6 flex flex-col gap-3 sm:gap-4 justify-between h-full min-h-0">
            {/* Top Stacked Banner */}
            <div className="flex-[1.15] min-h-0 overflow-hidden rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 group flex">
              <Link
                href={rightTopBanner.redirectUrl || '/products'}
                className="relative block w-full h-full overflow-hidden"
                title={rightTopBanner.title || 'Special Promotion'}
              >
                <BannerImage
                  src={rightTopBanner.image}
                  alt={rightTopBanner.title || 'Special Promotion'}
                />
              </Link>
            </div>

            {/* Bottom Stacked Banner */}
            <div className="flex-1 min-h-0 overflow-hidden rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 group flex">
              <Link
                href={rightBottomBanner.redirectUrl || '/products'}
                className="relative block w-full h-full overflow-hidden"
                title={rightBottomBanner.title || 'Special Promotion'}
              >
                <BannerImage
                  src={rightBottomBanner.image}
                  alt={rightBottomBanner.title || 'Special Promotion'}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. Fallback if exactly 2 banners: 50% - 50% split side-by-side
  if (middleBanners.length === 2) {
    return (
      <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-3.5 sm:mt-4" aria-label="Featured Offers">
        {/* Mobile View: Horizontal Swipeable Slider (< md) */}
        <div className="flex md:hidden overflow-x-auto snap-x snap-mandatory scrollbar-none gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {middleBanners.map((banner, index) => (
            <div
              key={banner._id || index}
              className="shrink-0 w-[86vw] sm:w-[75vw] snap-center overflow-hidden rounded-2xl shadow-xs group"
            >
              <Link
                href={banner.redirectUrl || '/products'}
                className="block w-full relative aspect-[2.35/1] overflow-hidden"
                title={banner.title || `Offer Banner ${index + 1}`}
              >
                <BannerImage
                  src={banner.image}
                  alt={banner.title || `Featured Offer ${index + 1}`}
                />
              </Link>
            </div>
          ))}
        </div>

        {/* Desktop View: Grid 2 cols (>= md) */}
        <div className="hidden md:grid md:grid-cols-2 gap-3 sm:gap-4">
          {middleBanners.map((banner, index) => (
            <div
              key={banner._id || index}
              className="overflow-hidden rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 group md:max-h-[340px]"
            >
              <Link
                href={banner.redirectUrl || '/products'}
                className="block w-full h-full relative aspect-[2.35/1] overflow-hidden"
                title={banner.title || `Offer Banner ${index + 1}`}
              >
                <BannerImage
                  src={banner.image}
                  alt={banner.title || `Featured Offer ${index + 1}`}
                />
              </Link>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // 3. Fallback if single banner: Full-width banner
  const singleBanner = middleBanners[0];
  return (
    <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-3.5 sm:mt-4" aria-label="Featured Offers">
      <div className="w-full overflow-hidden rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 group max-h-[360px]">
        <Link
          href={singleBanner.redirectUrl || '/products'}
          className="block w-full h-full relative aspect-[24/9] sm:aspect-[30/9] overflow-hidden"
          title={singleBanner.title || 'Featured Offer'}
        >
          <BannerImage
            src={singleBanner.image}
            alt={singleBanner.title || 'Featured Offer'}
          />
        </Link>
      </div>
    </section>
  );
}
