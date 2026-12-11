'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star, MessageCircle, PhoneCall } from 'lucide-react';
import PriceDisplay from './PriceDisplay';
import Badge from './Badge';
import CommonImage from './CommonImage';
import { useStoreSettings } from './common';
import {
  getPriorityColor,
  getPriorityVariant,
  getProductCoverImage,
} from '@/lib/productColorHelper';

export default function ProductCard({ product, settings: propSettings }) {
  const router = useRouter();
  const ctxSettings = useStoreSettings();
  const activeSettings = propSettings || ctxSettings;
  if (!product) return null;

  const {
    title,
    slug,
    images = [],
    basePrice = 0,
    originalPrice = 0,
    discountPercentage = 0,
    rating = 4.5,
  } = product;

  const priorityColor = getPriorityColor(product);
  const priorityVariant = getPriorityVariant(product);
  const displayImage = getProductCoverImage(product);

  const displayPrice =
    priorityVariant?.price !== undefined ? Number(priorityVariant.price) : basePrice;
  const displayOriginalPrice =
    priorityVariant?.originalPrice !== undefined
      ? Number(priorityVariant.originalPrice)
      : (originalPrice || basePrice);

  const discount =
    discountPercentage > 0
      ? discountPercentage
      : displayOriginalPrice > displayPrice
      ? Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)
      : 0;

  const numericRating = Number(rating) || 4.5;
  const moq = Math.max(1, Number(product.minOrderQuantity) || 1);

  const cleanWaPhone = (activeSettings?.whatsappNumber || '919876543210').replace(/[^0-9]/g, '');
  const callPhone = activeSettings?.helplinePhone || '+919876543210';

  const handleWhatsAppClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const productUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/product/${slug}` : '';
    const moqText = moq > 1 ? `\n📦 *Min. Qty:* ${moq} units` : '';
    const message = `Hello! I want wholesale details for:\n\n🛍️ *${title}*\n💰 *Price:* ₹${Number(displayPrice).toLocaleString('en-IN')}${moqText}\n🔗 *Link:* ${productUrl}\n\nPlease share availability & bulk rates.`;
    window.open(`https://wa.me/${cleanWaPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCallClick = (e) => {
    e.stopPropagation();
  };

  const handleCardClick = () => {
    if (slug) {
      router.push(`/product/${slug}`);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 hover:border-[var(--theme-primary)] hover:shadow-md transition-all duration-300 p-2 sm:p-2.5 flex flex-col justify-between cursor-pointer"
    >
      {/* Red Discount Badge: Top-Left Pill */}
      {discount > 0 && (
        <Badge
          variant="discount-solid"
          size="xs"
          className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 bg-[var(--theme-badge-bg)] text-[9px] sm:text-[10px] font-bold px-2.5 py-[3px] sm:py-1 rounded-full shadow-2xs tracking-tight pointer-events-none"
        >
          {discount}% OFF
        </Badge>
      )}

      {/* MOQ Badge: Top-Left under discount if minOrderQuantity > 1 */}
      {moq > 1 && (
        <span
          className={`absolute ${
            discount > 0 ? 'top-7 sm:top-8' : 'top-1.5 sm:top-2'
          } left-1.5 sm:left-2 z-10 bg-[var(--theme-primary-subtle)] text-[var(--theme-primary)] border border-[var(--theme-primary-border)] text-[9px] font-black px-2 py-0.5 rounded-full shadow-2xs tracking-tight pointer-events-none`}
        >
          Min: {moq}
        </span>
      )}

      {/* Clickable Card Body (Image, Title, Price, Rating -> Product Detail Page) */}
      <Link
        href={`/product/${slug}`}
        onClick={(e) => e.stopPropagation()}
        className="flex-1 flex flex-col"
      >
        {/* Compact Product Image Area */}
        <div className="relative w-full h-24 sm:h-32 md:h-36 flex items-center justify-center overflow-hidden py-1 rounded-lg">
          <CommonImage
            src={displayImage}
            alt={title}
            wrapperClassName="w-full h-full rounded-lg bg-transparent"
            className="group-hover:scale-105 transition-transform duration-300"
            objectFit="contain"
          />
        </div>

        {/* Product Details Section (Tight Spacing) */}
        <div className="mt-1 flex-1">
          {/* Product Title */}
          <h3
            title={title}
            className="font-semibold text-[11px] sm:text-xs md:text-[13px] text-[var(--theme-text-primary)] group-hover:text-[var(--theme-primary)] leading-tight line-clamp-1 truncate transition-colors"
          >
            {title}
          </h3>

          {/* Pricing Row: Common PriceDisplay Component */}
          <PriceDisplay
            price={displayPrice}
            originalPrice={displayOriginalPrice}
            size="card-blue"
            className="mt-0.5 sm:mt-1"
          />

          {/* Star Rating & Numeric Score */}
          <div className="flex items-center gap-1 mt-0.5 sm:mt-1">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                    star <= Math.floor(numericRating)
                      ? 'fill-[#FBBF24] text-[#FBBF24]'
                      : 'fill-slate-200 text-slate-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
              ({numericRating.toFixed(1)})
            </span>
          </div>
        </div>
      </Link>

      {/* Direct Wholesale Actions: WhatsApp & Call in Same Row */}
      <div className="mt-2 pt-1.5 border-t border-slate-100 grid grid-cols-2 gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={handleWhatsAppClick}
          title="Enquire on WhatsApp"
          className="flex items-center justify-center gap-1 py-1.5 sm:py-2 px-1.5 sm:px-2.5 rounded-full font-bold text-[10px] sm:text-xs text-white shadow-2xs active:scale-95 transition-all tracking-tight cursor-pointer"
          style={{ backgroundColor: 'var(--theme-whatsapp)' }}
        >
          <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="truncate">WhatsApp</span>
        </button>

        <a
          href={`tel:${callPhone}`}
          onClick={handleCallClick}
          title="Call to Enquire"
          aria-label="Call to Enquire"
          className="flex items-center justify-center gap-1 py-1.5 sm:py-2 px-1.5 sm:px-2.5 rounded-full font-bold text-[10px] sm:text-xs text-white shadow-2xs active:scale-95 transition-all tracking-tight cursor-pointer"
          style={{ backgroundColor: 'var(--theme-call)' }}
        >
          <PhoneCall className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="truncate">Call</span>
        </a>
      </div>
    </div>
  );
}
