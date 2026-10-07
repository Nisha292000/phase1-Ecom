'use client';

import React from 'react';
import Link from 'next/link';
import { Star, MessageCircle, ArrowRight } from 'lucide-react';
import PriceDisplay from './PriceDisplay';
import Badge from './Badge';
import CommonImage from './CommonImage';

export default function ProductCard({
  product,
  whatsappNumber = '919876543210',
  onAddToCart,
}) {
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

  const displayImage =
    (images && images[0]) ||
    product.mainImage ||
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop';

  const discount =
    discountPercentage > 0
      ? discountPercentage
      : originalPrice > basePrice
      ? Math.round(((originalPrice - basePrice) / originalPrice) * 100)
      : 0;

  const numericRating = Number(rating) || 4.5;
  const moq = Math.max(1, Number(product.minOrderQuantity) || 1);

  const handleQuickWhatsApp = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const unitPrice = product.sellingPrice || basePrice;
    const totalPrice = unitPrice * moq;
    const priceText = moq > 1
      ? `₹${totalPrice.toLocaleString('en-IN')} (₹${unitPrice.toLocaleString('en-IN')} × ${moq} units)`
      : `₹${unitPrice.toLocaleString('en-IN')}`;
    const qtyText = moq > 1 ? `\n📦 *Order Quantity:* ${moq} units (Min. Required: ${moq})` : '';
    const currentUrl = typeof window !== 'undefined' ? `${window.location.origin}/product/${slug}` : '';
    const message = `Hello! I want to enquire/order this item:\n\n🛍️ *${title}*${qtyText}\n💰 *Price:* ${priceText}\n🔗 *Link:* ${currentUrl}`;
    const cleanPhone = (whatsappNumber || '919876543210').replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="group relative bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 hover:border-blue-400 hover:shadow-md transition-all duration-300 p-2 sm:p-2.5 flex flex-col justify-between">
      {/* Red Discount Badge: Top-Left Pill */}
      {discount > 0 && (
        <Badge
          variant="discount-solid"
          size="xs"
          className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 bg-[#FF3B30] text-[9px] sm:text-[10px] px-1.5 sm:px-2 rounded-full shadow-2xs tracking-tight"
        >
          -{discount}%
        </Badge>
      )}

      {/* MOQ Badge: Top-Right Pill if minOrderQuantity > 1 */}
      {moq > 1 && (
        <span
          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-2xs tracking-tight"
        >
          Min: {moq}
        </span>
      )}

      {/* Compact Product Image Area */}
      <Link
        href={`/product/${slug}`}
        className="block relative w-full h-24 sm:h-32 md:h-36 flex items-center justify-center overflow-hidden py-1 rounded-lg"
      >
        <CommonImage
          src={displayImage}
          alt={title}
          wrapperClassName="w-full h-full rounded-lg bg-transparent"
          className="group-hover:scale-105 transition-transform duration-300"
          objectFit="contain"
        />
      </Link>

      {/* Product Details Section (Tight Spacing) */}
      <div className="mt-1 flex flex-col justify-between flex-1">
        <div>
          {/* Product Title */}
          <Link
            href={`/product/${slug}`}
            className="block group-hover:text-[#0066FF] transition-colors"
            title={title}
          >
            <h3 className="font-semibold text-[11px] sm:text-xs md:text-[13px] text-[#0F172A] leading-tight line-clamp-1 truncate">
              {title}
            </h3>
          </Link>

          {/* Pricing Row: Common PriceDisplay Component */}
          <PriceDisplay
            price={basePrice}
            originalPrice={originalPrice}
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

        {/* Action Buttons: WhatsApp & View (Dual Buttons) */}
        <div className="grid grid-cols-2 gap-1.5 mt-2 pt-1.5 border-t border-slate-100">
          <button
            onClick={handleQuickWhatsApp}
            title="Order on WhatsApp"
            className="flex items-center justify-center gap-1 py-1.5 px-1 sm:px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[10px] sm:text-xs text-center shadow-2xs active:scale-95 transition-all tracking-tight"
          >
            <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>WhatsApp</span>
          </button>

          <Link
            href={`/product/${slug}`}
            title="View Details"
            className="flex items-center justify-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[10px] sm:text-xs text-center shadow-2xs active:scale-95 transition-all tracking-tight"
          >
            <span>View</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
