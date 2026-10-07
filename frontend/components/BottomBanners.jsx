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

export default function BottomBanners({ banners = [] }) {
  const bottomBanners = banners
    .filter((b) => b.location === 'bottom' && b.isActive !== false)
    .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));

  if (!bottomBanners || bottomBanners.length === 0) {
    return null;
  }

  const firstBanner = bottomBanners[0];
  const secondBanner = bottomBanners[1];

  return (
    <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-5 mb-0" aria-label="Special Promotions">
      {/* Mobile View: Horizontal Swipeable Slider (< lg) */}
      <div className="flex lg:hidden overflow-x-auto snap-x snap-mandatory scrollbar-none gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {bottomBanners.map((banner, idx) => (
          <div
            key={banner._id || idx}
            className="shrink-0 w-[86vw] sm:w-[75vw] snap-center rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs group bg-slate-50"
          >
            <Link
              href={banner.redirectUrl || '/products'}
              className="block w-full relative aspect-[2.4/1] overflow-hidden"
              title={banner.title || `Promotional Banner ${idx + 1}`}
            >
              <BannerImage
                src={banner.image}
                alt={banner.title || `Promotional Banner ${idx + 1}`}
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
              />
            </Link>
          </div>
        ))}
      </div>

      {/* Desktop View: 8-col and 4-col Grid (>= lg) */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        {/* Left Promotional Banner (col-span-8 / ~67% width) */}
        {firstBanner && (
          <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50 flex">
            {/* Pure Creative Image Link - Strictly NO text or HTML button overlays */}
            <Link
              href={firstBanner.redirectUrl || '/products'}
              className="block w-full h-full relative aspect-[5/1] sm:aspect-[5.7/1] overflow-hidden"
              title={firstBanner.title || 'Electronics Fest'}
            >
              <BannerImage
                src={firstBanner.image}
                alt={firstBanner.title || 'Promotional Banner 1'}
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
              />
            </Link>
          </div>
        )}

        {/* Right Promotional Banner (col-span-4 / ~33% width) */}
        {secondBanner && (
          <div className="lg:col-span-4 rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-300 group bg-slate-50 flex">
            {/* Pure Creative Image Link - Strictly NO text or HTML button overlays */}
            <Link
              href={secondBanner.redirectUrl || '/section/todays-best-deals'}
              className="block w-full h-full relative aspect-[2.4/1] sm:aspect-[2.6/1] overflow-hidden"
              title={secondBanner.title || 'Super Saver Flash Deals'}
            >
              <BannerImage
                src={secondBanner.image}
                alt={secondBanner.title || 'Promotional Banner 2'}
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 select-none"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
