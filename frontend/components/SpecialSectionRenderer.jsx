'use client';

import React from 'react';
import Link from 'next/link';
import { Flame, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';
import SectionHeader from './SectionHeader';
import Container from './Container';

export default function SpecialSectionRenderer({ section, settings }) {
  if (!section || !section.items || section.items.length === 0) {
    return null;
  }

  const whatsappNum = settings?.whatsappNumber || '919876543210';

  return (
    <Container as="section" className="mt-4 sm:mt-5" aria-label={section.title}>
      {/* Header Bar */}
      <SectionHeader
        title={section.title}
        subtitle={section.subtitle}
        icon={<Flame className="w-4 h-4 sm:w-5 sm:h-5 fill-rose-500 text-rose-500" />}
        iconBg="bg-rose-50 text-rose-600"
        viewAllHref={`/section/${section.slug}`}
      />

      {/* Products Grid (Matching Reference Screenshot: 6 Columns on large screens, tight gaps) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {section.items.map((item, index) => {
          const product = item.product;
          if (!product) return null;

          return (
            <ProductCard
              key={product._id || index}
              product={product}
              whatsappNumber={whatsappNum}
            />
          );
        })}
      </div>
    </Container>
  );
}
