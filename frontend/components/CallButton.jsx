'use client';

import React from 'react';
import { PhoneCall } from 'lucide-react';

export default function CallButton({
  phone = '+919876543210',
  className = '',
  label = 'Call to Enquire',
  mobileLabel = 'Call Now',
}) {
  return (
    <a
      href={`tel:${phone}`}
      className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-6 py-2.5 sm:py-3.5 rounded-xl font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer ${className}`}
      style={{ backgroundColor: 'var(--theme-call)' }}
    >
      <PhoneCall className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
      <span className="truncate sm:hidden">{mobileLabel}</span>
      <span className="truncate hidden sm:inline">{label}</span>
    </a>
  );
}
