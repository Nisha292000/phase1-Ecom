'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ExternalLink } from 'lucide-react';
import Container from './Container';
import CommonImage from './CommonImage';

// Fallback 10 starter creative banners for Spotlight 1 (Top Scroller)
const DEFAULT_SPOTLIGHT_BANNERS = [
  {
    _id: 'spotlight-1',
    title: '7D Luxury Custom Fit Car Floor Mats',
    image: 'https://res.cloudinary.com/dfrg6bg5u/image/upload/v1794296715/ecommerce/products/ykeferalxe9cz0qsjay4.webp',
    location: 'spotlight-1',
    redirectUrl: '/product/premium-7d-luxury-car-floor-mats',
    displayOrder: 1,
  },
  {
    _id: 'spotlight-2',
    title: 'RoyalCraft Nappa Leatherette Seat Covers',
    image: 'https://res.cloudinary.com/dfrg6bg5u/image/upload/v1794297083/ecommerce/products/zheym52cwffpasj3vlvt.webp',
    location: 'spotlight-1',
    redirectUrl: '/product/royalcraft-nappa-leatherette-car-seat-covers',
    displayOrder: 2,
  },
  {
    _id: 'spotlight-3',
    title: 'Formula1 Solar Rotating Car Perfume Diffuser',
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/product/formula1-solar-rotating-car-perfume',
    displayOrder: 3,
  },
  {
    _id: 'spotlight-4',
    title: 'Dr. Physio Ergonomic Memory Foam Lumbar Cushion',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/product/dr-physio-ergonomic-memory-foam-car-lumbar-neck-rest-set',
    displayOrder: 4,
  },
  {
    _id: 'spotlight-5',
    title: 'Universal Memory Foam Car Neck Rest Pillow',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/product/universal-high-density-memory-foam-car-neck-rest-lumbar-pillow-set',
    displayOrder: 5,
  },
  {
    _id: 'spotlight-6',
    title: 'ArmorGuard 5-Layer All-Weather Waterproof Body Cover',
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/product/armorguard-5-layer-waterproof-car-cover',
    displayOrder: 6,
  },
  {
    _id: 'spotlight-7',
    title: 'StealthCam 4K Dual Dash Camera with Night Vision',
    image: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/product/stealthcam-4k-dual-dash-camera-wifi-gps',
    displayOrder: 7,
  },
  {
    _id: 'spotlight-8',
    title: 'GripPro Carbon Fiber Universal Anti-Slip Steering Cover',
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/product/grippro-carbon-fiber-car-steering-cover',
    displayOrder: 8,
  },
  {
    _id: 'spotlight-9',
    title: 'Interior Ambient Multi-Color LED Strip Light Kit',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/products?category=lights-lighting',
    displayOrder: 9,
  },
  {
    _id: 'spotlight-10',
    title: 'Professional Ceramic Wash & Detailing Kit',
    image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-1',
    redirectUrl: '/products?category=car-care-cleaning',
    displayOrder: 10,
  },
];

// Fallback 10 starter creative banners for Spotlight 2 (Interior Luxury & Comfort)
const DEFAULT_SPOTLIGHT_2_BANNERS = [
  {
    _id: 'spotlight2-1',
    title: 'Pegasus Premium Napa Leatherette Bucket Seat Covers',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/pegasus-premium-napa-leatherette-bucket-seat-covers',
    displayOrder: 1,
  },
  {
    _id: 'spotlight2-2',
    title: 'Autofurnish 9D Royal Carbon Finish Luxury Floor Mats',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/autofurnish-9d-royal-carbon-finish-luxury-floor-mats',
    displayOrder: 2,
  },
  {
    _id: 'spotlight2-3',
    title: 'NeonFlow 6-in-1 Symphony RGB Ambient Car Lights',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/neonflow-6-in-1-rgb-ambient-car-lights',
    displayOrder: 3,
  },
  {
    _id: 'spotlight2-4',
    title: 'Elegant Royal Comfort Velvet Quilted Seat Covers',
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/elegant-royal-comfort-velvet-quilted-seat-covers',
    displayOrder: 4,
  },
  {
    _id: 'spotlight2-5',
    title: 'AutoForm Grandeur Premium PU Leather Seat Cover Set',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/autoform-grandeur-premium-pu-leather-car-seat-cover-set',
    displayOrder: 5,
  },
  {
    _id: 'spotlight2-6',
    title: 'DriveComfort Wooden Bead Back Support Cooling Cushion',
    image: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/drivecomfort-wooden-bead-back-support-cooling-car-seat-cushion',
    displayOrder: 6,
  },
  {
    _id: 'spotlight2-7',
    title: 'Carnest Ultra-Plush Breathable Velvet Headrest Pillow Pair',
    image: 'https://rukminim2.flixcart.com/image/832/832/xif0q/car-pillow-cushion/z/l/9/ultimate-car-comfort-combo-neck-rest-backrest-wedge-seat-cushion-resized-original-imahhvfxfmbqzyz7.jpeg',
    location: 'spotlight-2',
    redirectUrl: '/product/carnest-ultra-plush-breathable-velvet-headrest-neck-pillow-pair',
    displayOrder: 7,
  },
  {
    _id: 'spotlight2-8',
    title: 'AutoGear Multi-Pocket PU Leather Backseat Organizer',
    image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/autogear-multi-pocket-pu-leather-backseat-car-organizer',
    displayOrder: 8,
  },
  {
    _id: 'spotlight2-9',
    title: 'DriveGenius 3-in-1 Car Seat Gap Filler Pocket Organizer',
    image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/drivegenius-3-in-1-car-seat-gap-filler-pocket-organizer-with-coin-box',
    displayOrder: 9,
  },
  {
    _id: 'spotlight2-10',
    title: 'Speedwav Universal Car Seat Headrest Coat Hanger Holder',
    image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800&auto=format&fit=crop&q=80',
    location: 'spotlight-2',
    redirectUrl: '/product/speedwav-universal-car-seat-headrest-coat-hanger-clothes-suit-holder',
    displayOrder: 10,
  },
];

/**
 * Pure Banner Creative Auto-Scroller
 * - 100% Dynamic from Admin / MongoDB banners collection (location: 'spotlight-1' or 'spotlight-2')
 * - Displays pure image creative banners with zero hardcoded text overlays
 * - Mobile view: Exactly 2 banners visible side-by-side simultaneously (w-[46.5vw] / w-[calc(50%-6px)])
 * - Laptop/Desktop screen: Smooth continuous auto-slide
 * - Clickable: Each banner directly backlinks to its product / custom URL
 */
export default function ProductSpotlightSlider({
  banners = [],
  location = 'spotlight-1',
  title = 'Spotlight Collections',
  badgeText = 'Auto Slide',
  subtitle = 'Explore popular car upgrades, interior styling & all-weather protection',
}) {
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Extract dynamic spotlight banners from MongoDB based on assigned location
  const activeSpotlightBanners = (banners || [])
    .filter((b) => {
      if (b.isActive === false) return false;
      if (location === 'spotlight-1') {
        return b.location === 'spotlight-1' || b.location === 'spotlight';
      }
      return b.location === location;
    })
    .sort((a, b) => (a.displayOrder || 1) - (b.displayOrder || 1));

  // If dynamic spotlight banners exist in DB for this location, use them; otherwise use default
  const defaultList = location === 'spotlight-2' ? DEFAULT_SPOTLIGHT_2_BANNERS : DEFAULT_SPOTLIGHT_BANNERS;
  const displayList = activeSpotlightBanners.length > 0 ? activeSpotlightBanners : defaultList;

  // Boundary check for navigation arrow enable/disable
  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  // Smooth Auto-Slide Effect (Continuous auto-step, pauses on hover or touch)
  useEffect(() => {
    if (!displayList || displayList.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      if (!sliderRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      const maxScroll = scrollWidth - clientWidth;
      // Scroll step sized per viewport (approx 1 card on mobile, 1-2 cards on desktop)
      const step = Math.min(260, clientWidth * 0.5);

      if (scrollLeft + step >= maxScroll - 15) {
        // Loop back smoothly to the beginning
        sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        sliderRef.current.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 2800);

    return () => clearInterval(interval);
  }, [displayList, isPaused]);

  // Manual scroll controls (arrow buttons)
  const handleScroll = (direction) => {
    if (!sliderRef.current) return;
    const scrollAmount = Math.max(sliderRef.current.clientWidth * 0.5, 260);
    sliderRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
    setTimeout(checkScroll, 350);
  };

  return (
    <Container as="section" className="mt-3.5 sm:mt-4 select-none" aria-label={title}>
      {/* Warm Automotive Light-Brown Container to distinctly separate the Slider from regular products */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#F6F0E8] via-[#EFE6DB] to-[#F6F0E8] border border-[#DFD1BD] p-3 sm:p-4 md:p-5 shadow-xs">
        {/* 1. Header Bar */}
        <div className="flex items-center justify-between mb-2.5 sm:mb-3 pb-2 border-b border-[#DFD1BD]/80">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#7A5229]/15 text-[#6B431D] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base md:text-lg font-black text-slate-900 tracking-tight">
                  {title}
                </h2>
                <span className="text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#7A5229] text-white shadow-2xs animate-pulse">
                  {badgeText}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#6A5A4A] font-medium line-clamp-1">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Navigation Controls (Arrows) */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Previous Banner"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer border border-[#DFD1BD] shadow-2xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              aria-label="Next Banner"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer border border-[#DFD1BD] shadow-2xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Auto-Sliding Banner Image Track */}
        <div
          ref={sliderRef}
          onScroll={checkScroll}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setTimeout(() => setIsPaused(false), 2000)}
          className="flex items-stretch gap-2.5 sm:gap-3.5 md:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-1 pt-0.5 -mx-0.5 px-0.5"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {displayList.map((banner, idx) => {
            const redirectHref = banner.redirectUrl || '/products';

            return (
              <div
                key={banner._id || idx}
                /* Mobile: w-[calc(50%-6px)] ensuring AT LEAST 2 BANNERS are visible simultaneously on screen */
                /* Tablet/Laptop: w-[220px] to w-[265px] with auto-slide */
                className="shrink-0 w-[calc(50%-6px)] sm:w-[210px] md:w-[235px] lg:w-[255px] snap-start"
              >
                <Link
                  href={redirectHref}
                  className="group block w-full relative aspect-square rounded-xl sm:rounded-2xl overflow-hidden border border-[#D5C6B1] bg-white p-1 sm:p-1.5 shadow-xs hover:shadow-xl hover:border-[var(--theme-primary)] hover:-translate-y-1 transition-all duration-300"
                  title={banner.title || `${title} Banner ${idx + 1}`}
                >
                  <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden relative">
                    {/* Pure Creative Banner Image - Zero HTML text overlays */}
                    <CommonImage
                      src={banner.image}
                      alt={banner.title || `${title} Banner ${idx + 1}`}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-500 ease-out select-none"
                      objectFit="cover"
                      fill={true}
                    />

                    {/* Subtle hover gradient and action icon */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300 pointer-events-none flex items-end justify-end p-2">
                      <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-slate-900 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-75 transition-all duration-200">
                        <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-800" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </Container>
  );
}
