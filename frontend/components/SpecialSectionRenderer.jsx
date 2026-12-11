'use client';

import React from 'react';
import ProductCard from './ProductCard';
import SectionHeader from './SectionHeader';
import Container from './Container';
import {
  SectionIconGraphic,
  getSectionIconTheme,
  hasSectionIcon,
} from './SectionIcon';

export default function SpecialSectionRenderer({ section, settings }) {
  if (!section || !section.items || section.items.length === 0) {
    return null;
  }

  const globalIcon = settings?.sectionIcon || '';
  const globalIconColor = settings?.sectionIconColor || 'rose';
  const showIcon = hasSectionIcon(globalIcon);
  const iconTheme = getSectionIconTheme(globalIconColor);

  return (
    <Container as="section" className="mt-4 sm:mt-5" aria-label={section.title}>
      {/* Header Bar */}
      <SectionHeader
        title={section.title}
        subtitle={section.subtitle}
        icon={
          showIcon ? (
            <SectionIconGraphic
              icon={globalIcon}
              iconColor={globalIconColor}
              size="md"
            />
          ) : null
        }
        iconBg={iconTheme.wrapperClass}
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
            />
          );
        })}
      </div>
    </Container>
  );
}
