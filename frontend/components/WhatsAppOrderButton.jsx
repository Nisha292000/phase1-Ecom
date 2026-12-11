'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppOrderButton({
  productTitle,
  price,
  selectedVariant,
  selectedAttrs = {},
  quantity = 1,
  minOrderQuantity = 1,
  phone = '919876543210',
  className = '',
}) {
  const handleWhatsAppClick = () => {
    let variantText = '';
    const activeAttrs = (selectedAttrs && Object.keys(selectedAttrs).length > 0)
      ? selectedAttrs
      : (selectedVariant?.attributes
          ? (typeof selectedVariant.attributes.entries === 'function'
              ? Object.fromEntries(selectedVariant.attributes)
              : selectedVariant.attributes)
          : null);

    if (activeAttrs && Object.keys(activeAttrs).length > 0) {
      const attrs = typeof activeAttrs.entries === 'function'
        ? Object.fromEntries(activeAttrs)
        : activeAttrs;

      const pairs = Object.entries(attrs)
        .filter(([_, val]) => val !== undefined && val !== null && val !== '')
        .map(([key, val]) => `${key}: ${val}`);

      if (pairs.length > 0) {
        variantText = `\n📌 *Selected Option:* ${pairs.join(', ')}`;
      }
    }

    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const unitPrice = Number(price) || 0;
    const effectiveMin = Math.max(1, Number(minOrderQuantity) || 1);
    const effectiveQty = Math.max(effectiveMin, Number(quantity) || 1);
    const totalPrice = unitPrice * effectiveQty;

    const qtyText = effectiveMin > 1
      ? `\n📦 *Quantity:* ${effectiveQty} units (Min. Required: ${effectiveMin})`
      : `\n📦 *Quantity:* ${effectiveQty} unit${effectiveQty > 1 ? 's' : ''}`;

    const priceText = effectiveQty > 1
      ? `₹${totalPrice.toLocaleString('en-IN')} (₹${unitPrice.toLocaleString('en-IN')} × ${effectiveQty})`
      : `₹${unitPrice.toLocaleString('en-IN')}`;

    const message = `Hello! I would like to place an order:\n\n🛍️ *${productTitle}*${variantText}${qtyText}\n💰 *Total Price:* ${priceText}\n🔗 *Product Link:* ${currentUrl}\n\nPlease confirm availability and delivery timeline.`;

    const cleanPhone = (phone || '919876543210').replace(/[^0-9]/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-6 py-2.5 sm:py-3.5 rounded-xl font-bold text-white shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer ${className}`}
      style={{ backgroundColor: 'var(--theme-whatsapp)' }}
    >
      <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
      <span className="truncate sm:hidden">WhatsApp</span>
      <span className="truncate hidden sm:inline">Order via WhatsApp</span>
    </button>
  );
}
