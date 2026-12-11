'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import CommonImage from './CommonImage';
import HeroVehicleFilter from './HeroVehicleFilter';

export default function HeroSlider({ banners = [], categories = [] }) {
  // -------------------------------------------------------------
  // 1. MOBILE HERO SLIDER STATE & DATA (Strictly for Mobile View)
  // -------------------------------------------------------------
  const mobileBanners = (banners || []).filter(
    (b) => b.location === 'mobile-hero' && b.isActive !== false
  );
  const topBanners = (banners || []).filter(
    (b) => b.location === 'top' && b.isActive !== false
  );

  // If dedicated mobile-hero banners exist, use them; otherwise use top banners or fallback
  const mobileSlides =
    mobileBanners.length > 0
      ? mobileBanners
      : topBanners.length > 0
      ? topBanners
      : [
          {
            _id: 'mobile-default-1',
            image:
              'https://res.cloudinary.com/dfrg6bg5u/image/upload/v1793979574/ecommerce/banners/us0bk5yjftvthqnrsrox.webp',
            title: 'Mega Car Accessories Fest',
            redirectUrl: '/products',
          },
          {
            _id: 'mobile-default-2',
            image:
              'https://res.cloudinary.com/dfrg6bg5u/image/upload/v1794296715/ecommerce/products/ykeferalxe9cz0qsjay4.webp',
            title: '7D Luxury All-Weather Mats',
            redirectUrl: '/products?category=interior-accessories',
          },
          {
            _id: 'mobile-default-3',
            image:
              'https://res.cloudinary.com/dfrg6bg5u/image/upload/v1793980555/ecommerce/banners/wwhucbocrtchjqaj4xkl.webp',
            title: 'Smart Car Electronics & 4K Dash Cams',
            redirectUrl: '/products?category=car-electronics-gadgets',
          },
        ];

  const [mobileCurrentIndex, setMobileCurrentIndex] = useState(0);
  const [mobileTouchStart, setMobileTouchStart] = useState(null);
  const [mobileTouchEnd, setMobileTouchEnd] = useState(null);

  // Mobile Auto-Slide Timer (3.5s interval)
  useEffect(() => {
    if (mobileSlides.length <= 1) return;

    const timer = setInterval(() => {
      setMobileCurrentIndex((prev) => (prev + 1) % mobileSlides.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [mobileSlides.length]);

  const handleMobilePrev = () => {
    setMobileCurrentIndex(
      (prev) => (prev - 1 + mobileSlides.length) % mobileSlides.length
    );
  };

  const handleMobileNext = () => {
    setMobileCurrentIndex((prev) => (prev + 1) % mobileSlides.length);
  };

  const onMobileTouchStart = (e) => {
    setMobileTouchEnd(null);
    setMobileTouchStart(e.targetTouches[0].clientX);
  };

  const onMobileTouchMove = (e) => {
    setMobileTouchEnd(e.targetTouches[0].clientX);
  };

  const onMobileTouchEnd = () => {
    if (!mobileTouchStart || !mobileTouchEnd) return;
    const distance = mobileTouchStart - mobileTouchEnd;
    if (distance > 45) {
      handleMobileNext();
    } else if (distance < -45) {
      handleMobilePrev();
    }
  };

  // -----------------------------------------------------------------
  // 2. LAPTOP / DESKTOP HERO SLIDER STATE & DATA (Completely Preserved)
  // -----------------------------------------------------------------
  const defaultBannerImage = '/banners/hero-vehicle-bg.jpg';
  const desktopSlides =
    topBanners.length > 0
      ? topBanners
      : [{ _id: 'default-hero', image: defaultBannerImage, title: 'Hero Vehicle Banner' }];

  const [desktopIndex, setDesktopIndex] = useState(0);
  const [isDesktopPaused, setIsDesktopPaused] = useState(false);

  useEffect(() => {
    if (desktopSlides.length <= 1 || isDesktopPaused) return;

    const timer = setInterval(() => {
      setDesktopIndex((prev) => (prev + 1) % desktopSlides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [desktopSlides.length, isDesktopPaused]);

  const handleDesktopPrev = () => {
    setDesktopIndex((prev) => (prev - 1 + desktopSlides.length) % desktopSlides.length);
  };

  const handleDesktopNext = () => {
    setDesktopIndex((prev) => (prev + 1) % desktopSlides.length);
  };

  return (
    <section className="w-full">
      {/* ============================================================== */}
      {/* 1. MOBILE HERO SLIDER (block sm:hidden)                       */}
      {/* Clean, dedicated auto-sliding banner slider for mobile only.   */}
      {/* Filter removed completely per user request.                    */}
      {/* 100% Dynamic from Admin / MongoDB banners.                    */}
      {/* ============================================================== */}
      <div className="block sm:hidden px-2 pt-2 pb-0.5">
        <div
          className="relative w-full overflow-hidden rounded-2xl shadow-md border border-slate-200/90 aspect-[2.1/1] bg-slate-900 select-none"
          onTouchStart={onMobileTouchStart}
          onTouchMove={onMobileTouchMove}
          onTouchEnd={onMobileTouchEnd}
        >
          {mobileSlides.map((banner, index) => {
            const isCurrent = index === mobileCurrentIndex;
            return (
              <Link
                key={banner._id || index}
                href={banner.redirectUrl || '/products'}
                className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                  isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
                title={banner.title || `Special Offer ${index + 1}`}
              >
                <CommonImage
                  src={banner.image}
                  alt={banner.title || `Mobile Banner ${index + 1}`}
                  priority={index === 0}
                  wrapperClassName="w-full h-full"
                  className="object-cover object-center w-full h-full select-none"
                  objectFit="cover"
                  fill={true}
                />
              </Link>
            );
          })}

          {/* Sleek Mobile Pagination Dots */}
          {mobileSlides.length > 1 && (
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full pointer-events-auto">
              {mobileSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileCurrentIndex(idx);
                  }}
                  aria-label={`Go to mobile slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === mobileCurrentIndex
                      ? 'w-5 bg-[var(--theme-primary)]'
                      : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. LAPTOP / DESKTOP HERO SLIDER (hidden sm:block)              */}
      {/* Flat edge-to-edge with HeroVehicleFilter intact.                */}
      {/* Completely unchanged on laptop/desktop screens.                */}
      {/* ============================================================== */}
      <div className="hidden sm:block w-full">
        <div
          className="relative w-full overflow-hidden sm:rounded-none bg-slate-950 group min-h-[460px] md:min-h-[520px] lg:min-h-[580px] flex items-center shadow-none border-0"
          onMouseEnter={() => setIsDesktopPaused(true)}
          onMouseLeave={() => setIsDesktopPaused(false)}
          aria-label="Hero Vehicle Search & Banners"
        >
          {/* Background Slides */}
          <div className="absolute inset-0 w-full h-full">
            {desktopSlides.map((banner, index) => {
              const isCurrent = index === desktopIndex;
              return (
                <div
                  key={banner._id || index}
                  className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                    isCurrent ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
                  }`}
                >
                  <CommonImage
                    src={banner.image}
                    alt={banner.title || `Hero Banner ${index + 1}`}
                    priority={index === 0}
                    wrapperClassName="w-full h-full"
                    className="object-cover object-right md:object-center w-full h-full"
                    objectFit="cover"
                  />
                </div>
              );
            })}

            {/* Gradient Overlay for Perfect Text & Filter Contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/35 to-black/15 md:to-transparent z-10 pointer-events-none" />
          </div>

          {/* Hero Vehicle Filter Overlay (Laptop/Desktop only) */}
          <div className="relative z-20 py-12 md:py-16 px-8 md:px-12 w-full max-w-5xl">
            <HeroVehicleFilter categories={categories} />
          </div>

          {/* Carousel Navigation Controls (When multiple desktop banners exist) */}
          {desktopSlides.length > 1 && (
            <>
              <button
                onClick={handleDesktopPrev}
                aria-label="Previous Banner"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-70 group-hover:opacity-100 hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleDesktopNext}
                aria-label="Next Banner"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-70 group-hover:opacity-100 hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Dot Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
            {desktopSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setDesktopIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === desktopIndex
                    ? 'w-6 bg-[var(--theme-primary)] shadow-sm'
                    : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
