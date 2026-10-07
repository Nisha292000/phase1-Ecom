'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Grid } from 'lucide-react';
import SectionHeader from './SectionHeader';
import Container from './Container';
import CommonImage from './CommonImage';

export default function ShopByCategory({ categories = [] }) {
  const sliderRef = useRef(null);

  if (!categories || categories.length === 0) {
    return null;
  }

  const handleScrollLeft = () => {
    if (sliderRef.current) {
      const scrollAmount = Math.max(sliderRef.current.clientWidth * 0.75, 200);
      sliderRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (sliderRef.current) {
      const scrollAmount = Math.max(sliderRef.current.clientWidth * 0.75, 200);
      sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <Container as="section" className="mt-3.5 sm:mt-4">
      {/* Section Header */}
      <SectionHeader
        title="Shop by Category"
        rightAction={
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/products"
              className="text-[11px] sm:text-xs font-semibold text-[#0066FF] hover:text-[#0052cc] flex items-center gap-1 group transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Slider Left & Right Buttons */}
            <div className="hidden sm:flex items-center gap-1 ml-1">
              <button
                onClick={handleScrollLeft}
                aria-label="Scroll Categories Left"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-100 hover:bg-[#0066FF] text-slate-600 hover:text-white border border-slate-200 flex items-center justify-center transition-colors shadow-xs active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleScrollRight}
                aria-label="Scroll Categories Right"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-100 hover:bg-[#0066FF] text-slate-600 hover:text-white border border-slate-200 flex items-center justify-center transition-colors shadow-xs active:scale-95 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        }
      />

      {/* Responsive Category Slider (8-9 in 1 row on desktop, compact on tablet & mobile, rest in smooth slider) */}
      <div
        ref={sliderRef}
        className="flex items-stretch gap-2.5 sm:gap-3 lg:gap-3.5 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {categories.map((category) => (
          <Link
            key={category._id}
            href={`/products?category=${category.slug}`}
            style={{ scrollSnapAlign: 'start' }}
            className="group shrink-0 w-[95px] sm:w-[115px] md:w-[calc((100%-50px)/6)] lg:w-[calc((100%-84px)/8)] xl:w-[calc((100%-96px)/9)] p-2 sm:p-2.5 lg:p-3 rounded-xl sm:rounded-2xl bg-[#F1F3F6] hover:bg-[#E6E8ED] border border-slate-200/70 hover:border-blue-300 hover:shadow-md transition-all flex flex-col items-center justify-between text-center select-none"
          >
            {/* Category Image (Scaled responsively) */}
            <div className="w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 lg:w-22 lg:h-22 xl:w-24 xl:h-24 flex items-center justify-center overflow-hidden">
              {category.image ? (
                <CommonImage
                  src={category.image}
                  alt={category.name}
                  wrapperClassName="w-full h-full bg-transparent"
                  className="mix-blend-multiply group-hover:scale-108 transition-transform duration-300"
                  objectFit="contain"
                />
              ) : (
                <Grid className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400" />
              )}
            </div>

            {/* Category Name inside the same gray card */}
            <span className="text-[11px] sm:text-xs lg:text-[13px] font-bold text-slate-800 group-hover:text-[#0066FF] mt-1.5 sm:mt-2 truncate w-full text-center transition-colors block">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </Container>
  );
}
