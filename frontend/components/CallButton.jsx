'use client';

import React from 'react';
import { PhoneCall } from 'lucide-react';

export default function CallButton({
  phone = '+919876543210',
  className = '',
  label = 'Call to Enquire',
}) {
  return (
    <a
      href={`tel:${phone}`}
      className={`inline-flex items-center justify-center gap-2 px-3 sm:px-6 py-3.5 rounded-xl font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer ${className}`}
      style={{ backgroundColor: 'var(--theme-call)' }}
    >
      <PhoneCall className="w-5 h-5 shrink-0" />
      <span className="truncate">{label}</span>
    </a>
  );
}
