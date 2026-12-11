'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import CommonImage from './CommonImage';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Headphones,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Share2,
  Star,
  PackageCheck,
  Layers,
  BadgePercent,
} from 'lucide-react';
import VariantSelector from './VariantSelector';
import ProductCard from './ProductCard';
import SectionHeader, { Heading } from './SectionHeader';
import Container from './Container';
import PriceDisplay from './PriceDisplay';
import Badge from './Badge';
import WhatsAppOrderButton from './WhatsAppOrderButton';
import CallButton from './CallButton';
import { useToast, showSuccessToast } from './common';
import { getPriorityColor, getPriorityVariant, extractPlainObject } from '@/lib/productColorHelper';

export default function ProductDetailClient({ product, settings, relatedProducts = [] }) {
  const {
    title,
    brand,
    category,
    images = [],
    colorImages = {},
    basePrice,
    originalPrice,
    description,
    shortDescription,
    attributes = [],
    variants = [],
    specifications = [],
    minOrderQuantity: rawMoq,
    rating = 4.6,
  } = product;

  const priorityColor = getPriorityColor(product);
  const priorityVariant = getPriorityVariant(product);

  const minOrderQuantity = Math.max(1, Number(rawMoq || product.minOrderQuantity) || 1);
  const [quantity, setQuantity] = useState(minOrderQuantity);

  // Image gallery and color selection states
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(priorityColor);

  // Active selected variant and attributes state (starts with priority variant so PDP matches catalog 100%)
  const [selectedVariant, setSelectedVariant] = useState(priorityVariant);
  const [selectedAttrs, setSelectedAttrs] = useState(
    priorityVariant?.attributes ? extractPlainObject(priorityVariant.attributes) : {}
  );

  // Default product fallback images
  const defaultImages =
    images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop'];

  // Normalize colorImages map
  const normalizedColorImgs =
    typeof colorImages?.entries === 'function'
      ? Object.fromEntries(colorImages)
      : colorImages && typeof colorImages === 'object'
      ? colorImages
      : {};

  // Compute active gallery based on selected color with fallback to defaultImages
  let activeGallery = defaultImages;
  const activeColorKey = selectedColor || priorityColor;
  if (activeColorKey && normalizedColorImgs[activeColorKey]) {
    const rawVal = normalizedColorImgs[activeColorKey];
    const colorImgsList = Array.isArray(rawVal)
      ? rawVal.filter((img) => typeof img === 'string' && img.trim())
      : typeof rawVal === 'string' && rawVal.trim()
      ? [rawVal.trim()]
      : [];

    if (colorImgsList.length > 0) {
      activeGallery = colorImgsList;
    }
  }

  // Handle color/variant change
  const handleVariantChange = (matchedVariant, updatedAttrs = {}) => {
    setSelectedVariant(matchedVariant);
    setSelectedAttrs(updatedAttrs);

    const colorKey = Object.keys(updatedAttrs).find(
      (k) => k.toLowerCase() === 'color' || k.toLowerCase() === 'colour'
    );
    const newColor = colorKey ? updatedAttrs[colorKey] : null;

    if (newColor !== selectedColor) {
      setSelectedColor(newColor);
      setActiveImageIndex(0);
    }
  };

  const safeImageIndex =
    activeImageIndex >= 0 && activeImageIndex < activeGallery.length ? activeImageIndex : 0;
  const currentHeroImage = activeGallery[safeImageIndex] || defaultImages[0];

  const currentPrice =
    selectedVariant?.price !== undefined ? Number(selectedVariant.price) : Number(basePrice) || 0;
  const currentOriginalPrice =
    selectedVariant?.originalPrice !== undefined
      ? Number(selectedVariant.originalPrice)
      : Number(originalPrice) || currentPrice;
  const isOutOfStock = selectedVariant
    ? selectedVariant.stock === 0
    : product.stock !== undefined
    ? product.stock === 0
    : false;

  const discount =
    currentOriginalPrice > currentPrice
      ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
      : 0;

  const numericRating = Number(rating) || 4.6;
  const activeSku = selectedVariant?.sku || product.sku;
  const totalAmount = currentPrice * quantity;

  // Quick bulk quantity presets tailored to MOQ
  const quickQtyPresets =
    minOrderQuantity > 1
      ? [minOrderQuantity, minOrderQuantity * 2, minOrderQuantity * 5, minOrderQuantity * 10]
      : [1, 5, 10, 25];

  const { toast } = useToast();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      showSuccessToast(toast, 'Product link copied to clipboard!');
    }
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + activeGallery.length) % activeGallery.length);
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % activeGallery.length);
  };

  const badgesList =
    settings?.pdpBadges && settings.pdpBadges.length > 0
      ? settings.pdpBadges.slice(0, 4)
      : [
          { text: 'Pan-India Dispatch', icon: 'truck' },
          { text: '100% Quality Checked', icon: 'shield' },
          { text: 'Easy Exchange Support', icon: 'returns' },
          { text: 'Direct Wholesale Rates', icon: 'sparkles' },
        ];

  const hasSpecs = Array.isArray(specifications) && specifications.length > 0;

  return (
    <Container className="py-4 sm:py-5 space-y-5 sm:space-y-6">
      {/* ========================================================
          MAIN TWO-COLUMN WHOLESALE SHOWCASE (12-COL GRID)
          ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
        {/* LEFT COLUMN: Sticky High-Contrast Gallery with Left Vertical Thumbnails (6 Cols) */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-row gap-2 sm:gap-3 items-start">
          {/* Vertical Thumbnails Strip (Left Side of Main Image) */}
          {activeGallery.length > 1 && (
            <div className="w-13 sm:w-16 md:w-[72px] shrink-0 flex flex-col gap-2 max-h-[260px] sm:max-h-[380px] overflow-y-auto py-0.5 px-0.5 scrollbar-none">
              {activeGallery.map((img, idx) => {
                const isActive = safeImageIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-13 h-13 sm:w-16 sm:h-16 md:w-[72px] md:h-[72px] rounded-xl sm:rounded-2xl overflow-hidden border bg-white shrink-0 transition-all cursor-pointer p-1 ${
                      isActive
                        ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/25 shadow-sm'
                        : 'border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-300'
                    }`}
                  >
                    <CommonImage
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      wrapperClassName="w-full h-full rounded-lg sm:rounded-xl"
                      objectFit="contain"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Main Hero Frame */}
          <div className="group relative flex-1 min-w-0 aspect-[4/3] rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50 via-white to-slate-100/70 border border-slate-200/90 overflow-hidden shadow-sm flex items-center justify-center">
            <CommonImage
              src={currentHeroImage}
              alt={title}
              priority={true}
              wrapperClassName="w-full h-full"
              className="p-3 sm:p-5 transition-transform duration-500 group-hover:scale-[1.03]"
              objectFit="contain"
            />

            {/* Top-Left Badges */}
            <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 flex flex-wrap items-center gap-1.5 sm:gap-2 z-20 pointer-events-none">
              {discount > 0 && (
                <Badge
                  variant="discount-solid"
                  size="sm"
                  className="bg-[var(--theme-badge-bg)] text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-black shadow-sm"
                >
                  {discount}% OFF
                </Badge>
              )}
              <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-900/85 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-xs">
                <BadgePercent className="w-3 h-3 text-emerald-400" />
                Wholesale Direct
              </span>
            </div>

            {/* Top-Right Share Action */}
            <button
              type="button"
              onClick={handleShare}
              className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/95 backdrop-blur-sm hover:bg-white text-slate-700 hover:text-[var(--theme-primary)] flex items-center justify-center shadow-md border border-slate-200/80 transition-all active:scale-90 cursor-pointer"
              title="Share Product"
              aria-label="Share Product"
            >
              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Prev / Next Gallery Arrows */}
            {activeGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md border border-slate-200/70 flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all active:scale-90 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md border border-slate-200/70 flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all active:scale-90 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                {/* Bottom-Right Image Counter */}
                <span className="absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 z-20 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-bold tracking-wide">
                  {safeImageIndex + 1} / {activeGallery.length}
                </span>
              </>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Wholesale Info, Pricing, Variants & Direct CTAs (6 Cols) */}
        <div className="lg:col-span-6 space-y-3.5 sm:space-y-4">
          {/* Brand, Category, Rating & SKU Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {brand && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--theme-primary-subtle)] border border-[var(--theme-primary-border)] text-[var(--theme-primary)] text-[11px] font-black uppercase tracking-wider">
                  {brand}
                </span>
              )}
              {category?.name && (
                <Link
                  href={`/products?category=${category.slug}`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-bold transition-colors"
                >
                  <Layers className="w-3 h-3 text-slate-500" />
                  <span>{category.name}</span>
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{numericRating.toFixed(1)}</span>
              </div>
              {activeSku && (
                <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  SKU: {activeSku}
                </span>
              )}
            </div>
          </div>

          {/* Product Title & Short Summary */}
          <div className="space-y-1">
            <h1 className="text-base sm:text-lg md:text-xl font-bold text-[#0B1528] tracking-tight leading-snug">
              {title}
            </h1>
            {shortDescription && (
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {shortDescription}
              </p>
            )}
          </div>

          {/* Wholesale Price & Stock Card (Single Row) */}
          <div className="px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-50 via-white to-slate-50/70 border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <PriceDisplay
                price={currentPrice}
                originalPrice={currentOriginalPrice}
                size="pdp"
                showSavings
                className="min-w-0"
              />

              {/* Compact Stock Pill */}
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>Out of Stock</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="sm:hidden">In Stock</span>
                  <span className="hidden sm:inline">In Stock • Ready to Dispatch</span>
                </span>
              )}
            </div>

            {minOrderQuantity > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70 text-[11px] text-slate-700 font-semibold">
                <span className="inline-flex items-center gap-1 bg-[var(--theme-primary-subtle)] text-[var(--theme-primary)] border border-[var(--theme-primary-border)] text-[10px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wide">
                  <PackageCheck className="w-3 h-3" />
                  MOQ: {minOrderQuantity} Units
                </span>
                <span>
                  Min. order:{' '}
                  <strong className="text-slate-900">
                    ₹{(currentPrice * minOrderQuantity).toLocaleString('en-IN')}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Dynamic Variant Selector */}
          <VariantSelector
            attributes={attributes}
            variants={variants}
            colorImages={colorImages}
            defaultColor={product.defaultColor || priorityColor}
            colorPriority={product.colorPriority}
            basePrice={basePrice}
            onVariantChange={handleVariantChange}
          />

          {/* Quantity Stepper + Quick Bulk Presets Card */}
          <div className="px-3 py-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/90 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="min-w-0">
                <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  Order Qty{' '}
                  {minOrderQuantity > 1 && (
                    <span className="text-[var(--theme-primary)]">(Min: {minOrderQuantity})</span>
                  )}
                </span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-medium block truncate">
                  Total:{' '}
                  <strong className="text-slate-950 font-bold text-xs sm:text-[13px]">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </strong>{' '}
                  <span className="text-[10px] sm:text-[11px]">
                    ({quantity} × ₹{currentPrice.toLocaleString('en-IN')})
                  </span>
                </span>
              </div>

              <div className="flex items-center border border-slate-300 rounded-lg sm:rounded-xl bg-white overflow-hidden shadow-2xs shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(minOrderQuantity, prev - 1))}
                  disabled={quantity <= minOrderQuantity}
                  className="w-7 h-7 sm:w-9 sm:h-9 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-sm sm:text-base cursor-pointer"
                  aria-label="Decrease quantity"
                  title={
                    quantity <= minOrderQuantity
                      ? `Minimum order is ${minOrderQuantity} units`
                      : 'Decrease'
                  }
                >
                  -
                </button>
                <input
                  type="number"
                  min={minOrderQuantity}
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) {
                      setQuantity(Math.max(minOrderQuantity, val));
                    }
                  }}
                  className="w-10 sm:w-12 h-7 sm:h-9 text-center text-xs sm:text-[13px] font-bold text-slate-900 border-x border-slate-200 focus:outline-none focus:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => prev + 1)}
                  className="w-7 h-7 sm:w-9 sm:h-9 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors font-bold text-sm sm:text-base cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Quick Bulk Quantity Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 mr-0.5">Quick Qty:</span>
              {quickQtyPresets.map((preset) => {
                const isSelected = quantity === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {preset} {preset === 1 ? 'Unit' : 'Units'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Direct Wholesale CTAs (WhatsApp & Call in Same Row on Mobile & Desktop) */}
          <div className="p-3 sm:p-0 rounded-2xl bg-white sm:bg-transparent border border-slate-200/90 sm:border-0 shadow-2xs sm:shadow-none space-y-2 sm:space-y-2.5">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <WhatsAppOrderButton
                productTitle={title}
                price={currentPrice}
                selectedVariant={selectedVariant}
                selectedAttrs={selectedAttrs}
                quantity={quantity}
                minOrderQuantity={minOrderQuantity}
                phone={settings?.whatsappNumber || '919876543210'}
                className="w-full py-2.5 sm:py-3.5 text-xs sm:text-[15px] rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg"
              />
              <CallButton
                phone={settings?.helplinePhone || '+919876543210'}
                label="Call to Enquire"
                mobileLabel="Call Now"
                className="w-full py-2.5 sm:py-3.5 text-xs sm:text-[15px] rounded-xl sm:rounded-2xl shadow-sm sm:shadow-md"
              />
            </div>
            <p className="text-[10px] sm:text-[11px] text-center text-slate-500 font-medium flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
              <span>Direct wholesale rates • Instant confirmation on WhatsApp & Call</span>
            </p>
          </div>

          {/* Unified Single-Bar Wholesale Guarantees (Matching Reference) */}
          {settings?.showPdpBadges !== false && badgesList.length > 0 && (
            <div className="rounded-2xl border border-slate-200/90 bg-white grid grid-cols-4 divide-x divide-slate-200/80 py-2.5 sm:py-3">
              {badgesList.map((badge, idx) => {
                const iconKey = (badge.icon || 'truck').toLowerCase();
                let iconEl = <Truck className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0F172A] stroke-[1.75]" />;

                if (iconKey === 'shield') {
                  iconEl = <ShieldCheck className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0F172A] stroke-[1.75]" />;
                } else if (iconKey === 'returns' || iconKey === 'rotate') {
                  iconEl = <RotateCcw className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0F172A] stroke-[1.75]" />;
                } else if (iconKey === 'sparkles' || iconKey === 'offer') {
                  iconEl = <Sparkles className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0F172A] stroke-[1.75]" />;
                } else if (iconKey === 'support' || iconKey === 'phone') {
                  iconEl = <Headphones className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0F172A] stroke-[1.75]" />;
                } else if (iconKey === 'clock') {
                  iconEl = <Clock className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#0F172A] stroke-[1.75]" />;
                }

                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-center text-center px-1.5 sm:px-2.5 gap-1"
                  >
                    {iconEl}
                    <span className="text-[10px] sm:text-xs font-semibold text-[#0F172A] leading-tight line-clamp-2">
                      {badge.text}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          PRODUCT DETAILS & TECHNICAL SPECIFICATIONS CARD
          ======================================================== */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Premium Dark Accent Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-r from-[#0B1528] via-slate-900 to-[#0B1528] text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <PackageCheck className="w-4 h-4 text-emerald-400" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold tracking-tight text-white">
                Product Details &amp; Specifications
              </h3>
              <p className="text-[11px] text-slate-300 hidden sm:block">
                Complete product overview, key highlights &amp; wholesale specifications
              </p>
            </div>
          </div>
          {brand && (
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-white uppercase tracking-wider">
              {brand}
            </span>
          )}
        </div>

        {/* Full 12-Col Split Body */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left 7 Cols: Larger Readable Overview + Wholesale Highlights */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-[var(--theme-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Overview &amp; Features</span>
              </h4>
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                {description ||
                  shortDescription ||
                  `${title} — Genuine wholesale quality product available for immediate bulk dispatch across India.`}
              </div>
            </div>

            {/* Highlight Pills to keep layout rich & balanced */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="block text-[11px] font-bold text-slate-900">Quality Checked</span>
                  <span className="block text-[10px] text-slate-500">100% Genuine Item</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[var(--theme-primary)] shrink-0" />
                <div>
                  <span className="block text-[11px] font-bold text-slate-900">Fast Dispatch</span>
                  <span className="block text-[10px] text-slate-500">Pan-India Delivery</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
                <BadgePercent className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <span className="block text-[11px] font-bold text-slate-900">Wholesale Rates</span>
                  <span className="block text-[10px] text-slate-500">Direct Bulk Support</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Technical Specifications or Wholesale Summary Table */}
          <div className="lg:col-span-5 space-y-2.5">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              {hasSpecs ? 'Technical Specifications' : 'Product & Wholesale Summary'}
            </h4>
            <div className="rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-200/70">
              {hasSpecs ? (
                specifications.map((spec, sIdx) => (
                  <div
                    key={sIdx}
                    className={`flex items-center justify-between gap-4 px-4 py-2.5 text-xs sm:text-[13px] ${
                      sIdx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'
                    }`}
                  >
                    <span className="font-semibold text-slate-500">{spec.key}</span>
                    <span className="font-bold text-slate-900 text-right">{spec.value}</span>
                  </div>
                ))
              ) : (
                [
                  ...(brand ? [{ key: 'Brand', value: brand }] : []),
                  ...(category?.name ? [{ key: 'Category', value: category.name }] : []),
                  ...(activeSku ? [{ key: 'Product SKU', value: activeSku }] : []),
                  { key: 'Min. Order Qty', value: `${minOrderQuantity} ${minOrderQuantity === 1 ? 'Unit' : 'Units'}` },
                  { key: 'Availability', value: isOutOfStock ? 'Out of Stock' : 'In Stock • Ready to Dispatch' },
                  { key: 'Order Channel', value: 'Direct WhatsApp & Call' },
                ].map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className={`flex items-center justify-between gap-4 px-4 py-2.5 text-xs sm:text-[13px] ${
                      rIdx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'
                    }`}
                  >
                    <span className="font-semibold text-slate-500">{row.key}</span>
                    <span className="font-bold text-slate-900 text-right">{row.value}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          RELATED PRODUCTS SECTION (STRICTLY 1 ROW)
          ======================================================== */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="pt-2" aria-label="Related Products">
          <SectionHeader
            title="Related Products"
            subtitle={category?.name ? `More popular wholesale items in ${category.name}` : undefined}
            icon={
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-[var(--theme-primary)] text-[var(--theme-primary)]" />
            }
            iconBg="bg-[var(--theme-primary-subtle)] text-[var(--theme-primary)]"
            viewAllHref={category?.slug ? `/products?category=${category.slug}` : undefined}
            className="mb-3 sm:mb-4"
          />

          <div className="flex lg:grid lg:grid-cols-6 gap-2.5 sm:gap-3.5 overflow-x-auto lg:overflow-visible scrollbar-none snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {relatedProducts.map((relProduct) => (
              <div
                key={relProduct._id}
                className="shrink-0 w-[160px] sm:w-[190px] md:w-[215px] lg:w-auto snap-start flex flex-col"
              >
                <ProductCard product={relProduct} settings={settings} />
              </div>
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
