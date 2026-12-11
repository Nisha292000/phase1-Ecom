'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Car,
  Shield,
  Smartphone,
  Lightbulb,
  Sparkles,
  ShieldAlert,
  Layers,
  ArrowRight,
} from 'lucide-react';
import Container from './Container';
import CommonImage from './CommonImage';

// Fallback category icons matching automotive categories
const CATEGORY_ICONS = {
  'interior-accessories': Car,
  'exterior-accessories': Shield,
  'car-electronics-gadgets': Smartphone,
  'lights-lighting': Lightbulb,
  'car-care-cleaning': Sparkles,
  'safety-emergency': ShieldAlert,
};

export default function ShopByCategory({ categories = [], settings = null }) {
  const containerRef = useRef(null);
  const [itemWidth, setItemWidth] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const autoPlayTimerRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const touchStartXRef = useRef(0);
  const touchEndXRef = useRef(0);

  const GAP = 10; // 10px subtle gap between categories
  const VISIBLE_COUNT = 4; // Exactly 4 categories visible at a time

  // Triple the list for smooth infinite step-by-step looping
  const baseCategories = categories && categories.length > 0 ? categories : [];
  const baseCount = baseCategories.length;
  const displayList = [...baseCategories, ...baseCategories, ...baseCategories];

  // Initialize index to the middle segment
  useEffect(() => {
    if (baseCount > 0) {
      setCurrentIndex(baseCount);
    }
  }, [baseCount]);

  // Calculate item width dynamically based on container width so exactly 3 fit with GAP
  const measureWidth = useCallback(() => {
    if (containerRef.current) {
      const containerW = containerRef.current.offsetWidth;
      if (containerW > 0) {
        // (totalWidth - (VISIBLE_COUNT - 1) * GAP) / VISIBLE_COUNT
        const calculatedWidth = (containerW - (VISIBLE_COUNT - 1) * GAP) / VISIBLE_COUNT;
        setItemWidth(Math.floor(calculatedWidth));
      }
    }
  }, [GAP, VISIBLE_COUNT]);

  useEffect(() => {
    measureWidth();
    const handleResize = () => {
      measureWidth();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [measureWidth]);

  // Advance to next category step
  const handleNext = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + 1);
  }, []);

  // Go to previous category step
  const handlePrev = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev - 1);
  }, []);

  // Step-by-step auto-play with pause for Mobile View only
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 640) return;
    if (isPaused || baseCount === 0) return;

    autoPlayTimerRef.current = setInterval(() => {
      handleNext();
    }, 2800); // 2.8s stationary pause between steps

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isPaused, baseCount, handleNext]);

  // Infinite wrap-around without visual jumps when transition completes
  const handleTransitionEnd = () => {
    if (baseCount === 0) return;

    if (currentIndex >= baseCount * 2) {
      // Reached the end of the middle set -> reset to start of middle set instantly
      setIsTransitioning(false);
      setCurrentIndex(baseCount);
    } else if (currentIndex < baseCount) {
      // Reached before the middle set -> reset to end of middle set instantly
      setIsTransitioning(false);
      setCurrentIndex(baseCount * 2 - 1);
    }
  };

  // Re-enable transition after instant reset
  useEffect(() => {
    if (!isTransitioning) {
      const timeout = setTimeout(() => {
        setIsTransitioning(true);
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [isTransitioning]);

  // User interaction handlers (pause auto-play on touch/hover)
  const handleUserInteractionStart = () => {
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const handleUserInteractionEnd = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 2500);
  };

  const onTouchStart = (e) => {
    handleUserInteractionStart();
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = e.touches[0].clientX;
  };

  const onTouchMove = (e) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const onTouchEnd = () => {
    handleUserInteractionEnd();
    const diff = touchStartXRef.current - touchEndXRef.current;
    if (diff > 45) {
      handleNext();
    } else if (diff < -45) {
      handlePrev();
    }
  };

  if (!categories || categories.length === 0) {
    return null;
  }

  const stepDistance = itemWidth + GAP;
  const translateX = -(currentIndex * stepDistance);

  return (
    <Container as="section" className="my-2 sm:my-3 select-none" aria-label="Shop by Category">
      {/* Curved Automotive Luxury Category Container */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#F8FAFC] via-[#F1F5F9] to-[#E8EDF4] border border-[#CBD5E1] p-3 sm:p-4 md:p-5 shadow-xs relative overflow-hidden">
        {/* 1. Header Bar inside Curved Section */}
        <div className="flex items-center justify-between mb-2.5 sm:mb-3.5 pb-2 border-b border-[#CBD5E1]/80">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[var(--theme-primary)] text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base md:text-lg font-black text-slate-900 tracking-tight">
                  Shop by Category
                </h2>
                <span className="text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[var(--theme-primary-subtle)] text-[var(--theme-primary)] border border-[var(--theme-primary)]/20 hidden sm:inline-block">
                  Genuine Vehicle Upgrades
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium line-clamp-1">
                Precision-fit interior, exterior, gadgets & car care parts for your vehicle
              </p>
            </div>
          </div>

          <Link
            href="/categories"
            className="text-[11px] sm:text-xs font-bold text-[var(--theme-primary)] hover:text-[var(--theme-primary-hover)] flex items-center gap-1 group shrink-0 transition-colors"
          >
            <span>All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* ============================================================== */}
        {/* 2. MOBILE VIEW (block sm:hidden)                              */}
        {/* 4 Categories Circular Step Carousel - Tight compact slider     */}
        {/* ============================================================== */}
        <div className="block sm:hidden">
          <div
            ref={containerRef}
            className="relative w-full overflow-hidden py-0.5 select-none"
            onMouseEnter={handleUserInteractionStart}
            onMouseLeave={handleUserInteractionEnd}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <div
              className="flex items-start"
              style={{
                gap: `${GAP}px`,
                transform: `translateX(${translateX}px)`,
                transition: isTransitioning
                  ? 'transform 750ms cubic-bezier(0.25, 1, 0.5, 1)'
                  : 'none',
              }}
              onTransitionEnd={handleTransitionEnd}
            >
              {displayList.map((category, idx) => {
                const FallbackIcon = CATEGORY_ICONS[category.slug] || Layers;

                return (
                  <Link
                    key={`${category._id || category.slug}-${idx}`}
                    href={`/products?category=${category.slug}`}
                    className="group flex flex-col items-center shrink-0 cursor-pointer text-center"
                    style={{ width: itemWidth > 0 ? `${itemWidth}px` : '23%' }}
                    title={category.name}
                  >
                    {/* Circular Category Container with white border popping over curved background */}
                    <div className="w-[66px] h-[66px] rounded-full border-2 border-white shadow-xs group-hover:border-[var(--theme-primary)] group-hover:shadow-md group-hover:scale-105 transition-all duration-300 overflow-hidden relative mx-auto shrink-0 bg-white">
                      {category.image ? (
                        <CommonImage
                          src={category.image}
                          alt={category.name}
                          wrapperClassName="w-full h-full rounded-full"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 ease-out"
                          objectFit="cover"
                          fill={true}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100">
                          <FallbackIcon className="w-7 h-7 text-slate-700 group-hover:text-[var(--theme-primary)] transition-colors" />
                        </div>
                      )}
                    </div>

                    {/* Category Title below circle */}
                    <span className="text-[10.5px] font-bold text-slate-800 group-hover:text-[var(--theme-primary)] text-center transition-colors line-clamp-1 w-full tracking-tight mt-1 px-0.5">
                      {category.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. LAPTOP / DESKTOP VIEW (hidden sm:block)                     */}
        {/* Substantial, Solid, Tactile Cards (Bhari-Bhari Design)        */}
        {/* ============================================================== */}
        <div className="hidden sm:block">
          <div className="w-full grid sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3 md:gap-3.5 items-stretch">
            {categories.map((category) => {
              const FallbackIcon = CATEGORY_ICONS[category.slug] || Layers;
              const subCount = Array.isArray(category.subcategories) ? category.subcategories.length : 0;

              return (
                <Link
                  key={category._id || category.slug}
                  href={`/products?category=${category.slug}`}
                  className="group flex flex-col items-center w-full cursor-pointer select-none rounded-2xl bg-white p-2.5 sm:p-3 border border-slate-200/90 shadow-2xs hover:shadow-xl hover:border-[var(--theme-primary)] hover:-translate-y-1 transition-all duration-300 text-center"
                  title={`Browse ${category.name}`}
                >
                  {/* Category Image Box - Full Bleed, Zero Blank Area */}
                  <div className="w-full aspect-square rounded-xl bg-slate-100 border border-slate-200/60 shadow-inner overflow-hidden relative shrink-0 flex items-center justify-center p-0">
                    {category.image ? (
                      <CommonImage
                        src={category.image}
                        alt={category.name}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                        objectFit="cover"
                        fill={true}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100">
                        <FallbackIcon className="w-10 h-10 text-slate-600 group-hover:text-[var(--theme-primary)] transition-colors" />
                      </div>
                    )}

                    {/* Subtle dark gradient overlay at bottom for automotive depth */}
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity pointer-events-none" />
                  </div>

                  {/* Bold Category Name Label */}
                  <span className="text-xs sm:text-[13px] md:text-sm font-black text-slate-900 group-hover:text-[var(--theme-primary)] text-center transition-colors mt-2 line-clamp-1 w-full tracking-tight px-0.5">
                    {category.name}
                  </span>

                  {/* Subcategories count badge */}
                  <span className="inline-flex items-center gap-1 text-[10px] md:text-[11px] font-bold text-slate-600 bg-slate-100 group-hover:bg-[var(--theme-primary-subtle)] group-hover:text-[var(--theme-primary)] px-2.5 py-0.5 rounded-full transition-colors mt-1.5">
                    {subCount > 0 ? `${subCount} Types` : 'Explore'}
                  </span>

                  {/* Expanding Accent Underline on hover */}
                  <div className="w-0 group-hover:w-6 h-0.5 bg-[var(--theme-primary)] rounded-full transition-all duration-300 mt-1.5" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </Container>
  );
}
