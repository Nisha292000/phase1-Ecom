'use client';

import React from 'react';
import { Truck, RotateCcw, ShieldCheck, Headphones, Tag } from 'lucide-react';

const iconMap = {
  truck: Truck,
  returns: RotateCcw,
  shield: ShieldCheck,
  support: Headphones,
  offer: Tag,
};

export default function USPBar({ uspItems = [] }) {
  if (!uspItems || uspItems.length === 0) {
    return null;
  }

  // Max 5 items as strictly required
  const displayItems = uspItems.slice(0, 5);

  return (
    <section className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-2.5 sm:mt-3">
      <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-2xs py-2.5 sm:py-3.5 px-3.5 sm:px-6">
        {/* On mobile: smooth horizontal touch swipe slider. On tablet/desktop: clean grid */}
        <div className="flex md:grid md:grid-cols-5 items-center gap-3.5 sm:gap-4 lg:gap-6 overflow-x-auto md:overflow-visible scrollbar-none scroll-smooth snap-x snap-mandatory pb-1 md:pb-0">
          {displayItems.map((item, index) => {
            const IconComponent = iconMap[item.icon] || Tag;
            return (
              <div
                key={index}
                className="shrink-0 min-w-[145px] sm:min-w-[165px] md:min-w-0 md:shrink flex items-center gap-2.5 sm:gap-3 group snap-start select-none"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg sm:rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-[#0066FF] group-hover:bg-[#0066FF] group-hover:text-white transition-all">
                  <IconComponent className="w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-900 tracking-tight leading-tight truncate">
                    {item.title}
                  </h4>
                  {item.subtitle && (
                    <p className="text-[10px] sm:text-[11px] md:text-xs text-slate-500 font-medium truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
