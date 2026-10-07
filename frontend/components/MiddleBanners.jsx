'use client';

import React from 'react';
import Link from 'next/link';
import CommonImage from './CommonImage';

function BannerImage({ src, alt, className = 'w-full h-full object-cover object-center select-none' }) {
  return (
    <CommonImage
      src={src}
      alt={alt}
      wrapperClassName="w-full h-full"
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

  // 1. Layout matching reference image: 1 large left banner + 2 stacked right banners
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
              className="shrink-0 w-[86vw] sm:w-[75vw] snap-center overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs group bg-slate-50"
            >
              <Link
                href={banner.redirectUrl || '/products'}
                className="block w-full relative aspect-[2.2/1] overflow-hidden"
                title={banner.title || `Offer Banner ${idx + 1}`}
              >
                <BannerImage
                  src={banner.image}
                  alt={banner.title || `Featured Offer ${idx + 1}`}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
                />
              </Link>
            </div>
          ))}
        </div>

        {/* Desktop View: 1 Large Left Banner + 2 Stacked Right Banners (>= md) */}
        <div className="hidden md:grid md:grid-cols-12 gap-3 sm:gap-4 items-stretch">
          {/* Left Column: 1 Large Main Banner (~58% width on desktop) */}
          <div className="md:col-span-7 flex">
            <div className="w-full overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50 flex">
              {/* Pure Creative Image Link - Strictly NO text or HTML button overlays */}
              <Link
                href={leftBanner.redirectUrl || '/products'}
                className="relative block w-full h-full aspect-[2.25/1] sm:aspect-[2.3/1] md:aspect-auto overflow-hidden flex"
                title={leftBanner.title || 'Featured Offer'}
              >
                <BannerImage
                  src={leftBanner.image}
                  alt={leftBanner.title || 'Featured Offer'}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
                />
              </Link>
            </div>
          </div>

          {/* Right Column: 2 Stacked Smaller Banners (~42% width on desktop) */}
          <div className="md:col-span-5 flex flex-col gap-3 sm:gap-4 justify-between h-full min-h-0">
            {/* Top Stacked Banner */}
            <div className="flex-1 min-h-0 overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50 flex flex-col">
              <Link
                href={rightTopBanner.redirectUrl || '/products'}
                className="relative block w-full h-full flex-1 aspect-[3.6/1] sm:aspect-[3.8/1] md:aspect-auto overflow-hidden flex"
                title={rightTopBanner.title || 'Special Promotion'}
              >
                <BannerImage
                  src={rightTopBanner.image}
                  alt={rightTopBanner.title || 'Special Promotion'}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
                />
              </Link>
            </div>

            {/* Bottom Stacked Banner */}
            <div className="flex-1 min-h-0 overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50 flex flex-col">
              <Link
                href={rightBottomBanner.redirectUrl || '/products'}
                className="relative block w-full h-full flex-1 aspect-[3.6/1] sm:aspect-[3.8/1] md:aspect-auto overflow-hidden flex"
                title={rightBottomBanner.title || 'Special Promotion'}
              >
                <BannerImage
                  src={rightBottomBanner.image}
                  alt={rightBottomBanner.title || 'Special Promotion'}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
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
              className="shrink-0 w-[86vw] sm:w-[75vw] snap-center overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs group bg-slate-50"
            >
              <Link
                href={banner.redirectUrl || '/products'}
                className="block w-full relative aspect-[2/1] overflow-hidden"
                title={banner.title || `Offer Banner ${index + 1}`}
              >
                <BannerImage
                  src={banner.image}
                  alt={banner.title || `Featured Offer ${index + 1}`}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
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
              className="overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50"
            >
              <Link
                href={banner.redirectUrl || '/products'}
                className="block w-full h-full relative aspect-[2/1] overflow-hidden"
                title={banner.title || `Offer Banner ${index + 1}`}
              >
                <BannerImage
                  src={banner.image}
                  alt={banner.title || `Featured Offer ${index + 1}`}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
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
      <div className="w-full overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50">
        <Link
          href={singleBanner.redirectUrl || '/products'}
          className="block w-full h-full relative aspect-[21/9] sm:aspect-[28/9] overflow-hidden"
          title={singleBanner.title || 'Featured Offer'}
        >
          <BannerImage
            src={singleBanner.image}
            alt={singleBanner.title || 'Featured Offer'}
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
          />
        </Link>
      </div>
    </section>
  );
}
