'use client';

import React from 'react';
import {
  ShieldCheck,
  Truck,
  PackageCheck,
  Headphones,
  RotateCcw,
  Star,
  Tag,
} from 'lucide-react';
import Container from './Container';

const ICON_MAP = {
  shield: ShieldCheck,
  trusted: ShieldCheck,
  truck: Truck,
  delivery: Truck,
  returns: PackageCheck,
  package: PackageCheck,
  rotate: RotateCcw,
  support: Headphones,
  headphones: Headphones,
  star: Star,
  offer: Tag,
};

const DEFAULT_USP_ITEMS = [
  {
    title: 'Trusted Brand',
    icon: 'shield',
  },
  {
    title: 'Fast Delivery',
    icon: 'truck',
  },
  {
    title: 'Easy Returns',
    icon: 'returns',
  },
  {
    title: '24/7 Support',
    icon: 'support',
  },
];

/**
 * USP Bar (Trust Strip)
 * Visible strictly on Mobile screens (block sm:hidden).
 * Completely hidden on Laptop/Desktop screens per design requirement.
 * Ultra-compact layout with zero extra wasted space.
 */
export default function USPBar({ uspItems = [] }) {
  const items = Array.isArray(uspItems) && uspItems.length > 0 ? uspItems.slice(0, 4) : DEFAULT_USP_ITEMS;

  return (
    <Container as="section" className="block sm:hidden mt-2 mb-1.5 select-none" aria-label="Store Guarantees">
      <div className="rounded-xl bg-white border border-slate-200/90 shadow-2xs py-2 px-1">
        <div className="grid grid-cols-4 divide-x divide-slate-100">
          {items.map((item, index) => {
            const IconComponent = ICON_MAP[item.icon] || ShieldCheck;

            return (
              <div
                key={index}
                className="group flex flex-col items-center justify-center px-1 py-0.5 cursor-pointer text-center"
              >
                {/* Icon Container with subtle theme transition & lift on hover */}
                <div className="relative flex items-center justify-center text-slate-800 group-hover:text-[var(--theme-primary)] group-hover:scale-105 transition-all duration-200">
                  <IconComponent
                    className="w-5 h-5 stroke-[2.2]"
                    aria-hidden="true"
                  />
                </div>

                {/* Title centered directly underneath icon */}
                <span className="text-[10px] font-bold text-slate-800 group-hover:text-[var(--theme-primary)] text-center leading-tight mt-1 transition-colors line-clamp-1">
                  {item.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Container>
  );
}
