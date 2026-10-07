'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import CommonImage from './CommonImage';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Headphones,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  Share2,
  ArrowRight,
} from 'lucide-react';
import VariantSelector from './VariantSelector';
import WhatsAppOrderButton from './WhatsAppOrderButton';
import CallButton from './CallButton';
import ProductCard from './ProductCard';
import SectionHeader, { Heading } from './SectionHeader';
import Container from './Container';
import Breadcrumb from './Breadcrumb';
import PriceDisplay from './PriceDisplay';
import Badge from './Badge';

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
    minOrderQuantity: rawMoq,
    whatsappCustomNumber,
  } = product;

  const minOrderQuantity = Math.max(1, Number(rawMoq || product.minOrderQuantity) || 1);
  const [quantity, setQuantity] = useState(minOrderQuantity);

  // Image gallery and color selection states
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);

  // Active selected variant and attributes state (starts null so PDP matches homepage 100%)
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedAttrs, setSelectedAttrs] = useState({});

  // Default product fallback images
  const defaultImages =
    images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop'];

  // Normalize colorImages map
  const normalizedColorImgs = typeof colorImages?.entries === 'function'
    ? Object.fromEntries(colorImages)
    : (colorImages && typeof colorImages === 'object' ? colorImages : {});

  // Compute active gallery based on selected color with fallback to defaultImages
  let activeGallery = defaultImages;
  if (selectedColor && normalizedColorImgs[selectedColor]) {
    const rawVal = normalizedColorImgs[selectedColor];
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

    // Detect if any selected attribute is Color / Colour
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
    activeImageIndex >= 0 && activeImageIndex < activeGallery.length
      ? activeImageIndex
      : 0;
  const currentHeroImage =
    activeGallery[safeImageIndex] || defaultImages[0];

  // Current active pricing: starts with exact homepage basePrice
  const currentPrice = selectedVariant?.price !== undefined
    ? selectedVariant.price
    : basePrice;
  const currentOriginalPrice = selectedVariant?.originalPrice !== undefined
    ? selectedVariant.originalPrice
    : (originalPrice || basePrice);
  const currentStock = selectedVariant?.stock !== undefined ? selectedVariant.stock : (product.stock || 25);
  const isOutOfStock = selectedVariant ? selectedVariant.stock === 0 : false;

  const discount =
    currentOriginalPrice > currentPrice
      ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
      : 0;

  const whatsappPhone =
    whatsappCustomNumber || settings?.whatsappNumber || '919876543210';
  const callPhone = settings?.helplinePhone || '+919876543210';

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Product link copied to clipboard!');
    }
  };

  return (
    <Container className="py-5 sm:py-7 space-y-6 sm:space-y-8">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          ...(category?.name
            ? [{ label: category.name, href: `/products?category=${category.slug}` }]
            : []),
          { label: title },
        ]}
      />

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start">
        {/* Left Column: Image Gallery (5 Cols) */}
        <div className="lg:col-span-5 space-y-3 sm:space-y-4">
          {/* Main Hero Image */}
          <div className="w-full relative aspect-[4/3] rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-200 overflow-hidden shadow-xs flex items-center justify-center">
            <CommonImage
              src={currentHeroImage}
              alt={title}
              priority={true}
              wrapperClassName="w-full h-full"
              className="p-3 sm:p-5"
              objectFit="contain"
            />
            {discount > 0 && (
              <Badge
                variant="discount-solid"
                size="sm"
                className="absolute top-4 left-4 bg-red-600 px-3 py-1 rounded-full text-xs font-black z-20"
              >
                {discount}% OFF
              </Badge>
            )}
            <button
              onClick={handleShare}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm text-slate-700 hover:text-blue-600 flex items-center justify-center shadow-md transition-all active:scale-90 z-20"
              title="Share Product"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnails Row (Strictly scoped to activeGallery) */}
          {activeGallery.length > 1 && (
            <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
              {activeGallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    safeImageIndex === idx
                      ? 'border-blue-600 ring-2 ring-blue-600/30'
                      : 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                  }`}
                >
                  <CommonImage
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    wrapperClassName="w-full h-full"
                    objectFit="cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product Info & Dynamic Selectors (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5 sm:space-y-6">
          <div className="space-y-4 max-w-2xl">
            {/* Brand & Badge */}
            <div className="flex items-center justify-between">
              {brand ? (
                <Badge variant="brand" size="sm" className="uppercase tracking-widest font-black rounded-full px-3 py-1">
                  {brand}
                </Badge>
              ) : (
                <span />
              )}
              {category?.name && (
                <span className="text-xs font-semibold text-slate-500">
                  {category.name}
                </span>
              )}
            </div>

            {/* Title (Responsive Common Heading) */}
            <Heading as="h1" size="product">
              {title}
            </Heading>

            {/* Short Description */}
            {shortDescription && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {shortDescription}
              </p>
            )}

            {/* Price Box: Common PriceDisplay Component */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <PriceDisplay
                price={currentPrice}
                originalPrice={currentOriginalPrice}
                size="pdp"
                showSavings
              />
              {minOrderQuantity > 1 && (
                <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-slate-200/60 text-xs text-blue-700 font-semibold">
                  <span className="bg-blue-100 text-blue-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wide">
                    Min. Order
                  </span>
                  <span>Minimum {minOrderQuantity} units required per order (Min. ₹{(currentPrice * minOrderQuantity).toLocaleString('en-IN')})</span>
                </div>
              )}
            </div>

            {/* Stock Availability Indicator */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              {isOutOfStock ? (
                <div className="flex items-center gap-1.5 text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  <span>Currently Out of Stock (Enquire for restock)</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-emerald-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>In Stock & Ready for Immediate Dispatch</span>
                </div>
              )}
            </div>

            {/* Dynamic Attributes & Variant Selector (Sizes, Colors, Volume, etc.) */}
            <VariantSelector
              attributes={attributes}
              variants={variants}
              colorImages={colorImages}
              basePrice={basePrice}
              onVariantChange={handleVariantChange}
            />

            {/* Quantity Selector with Minimum Order Enforcement */}
            <div className="flex items-center justify-between gap-3 p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <span className="block text-xs font-bold text-slate-800">
                  Select Quantity {minOrderQuantity > 1 && <span className="text-blue-600 font-semibold">(Min: {minOrderQuantity})</span>}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  {quantity > 1 ? `Total: ₹${(currentPrice * quantity).toLocaleString('en-IN')}` : `₹${currentPrice.toLocaleString('en-IN')} / unit`}
                </span>
              </div>

              <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden shadow-2xs">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(minOrderQuantity, prev - 1))}
                  disabled={quantity <= minOrderQuantity}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-lg cursor-pointer"
                  aria-label="Decrease quantity"
                  title={quantity <= minOrderQuantity ? `Minimum order is ${minOrderQuantity} units` : 'Decrease'}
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
                  className="w-12 sm:w-14 h-9 sm:h-10 text-center text-sm font-bold text-slate-900 border-x border-slate-200 focus:outline-none focus:bg-blue-50/50"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => prev + 1)}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors font-bold text-lg cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Direct Action Buttons (WhatsApp & Call) in 1 Row */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-2">
              <WhatsAppOrderButton
                productTitle={title}
                price={currentPrice}
                quantity={quantity}
                minOrderQuantity={minOrderQuantity}
                selectedVariant={selectedVariant}
                selectedAttrs={selectedAttrs}
                phone={whatsappPhone}
                className="w-full text-xs sm:text-sm md:text-base py-3 sm:py-3.5 px-2 sm:px-4"
              />

              <CallButton
                phone={callPhone}
                className="w-full text-xs sm:text-sm md:text-base py-3 sm:py-3.5 px-2 sm:px-4"
                label={
                  <>
                    <span className="hidden sm:inline">Call Helpline: {callPhone}</span>
                    <span className="sm:hidden">Call Helpline</span>
                  </>
                }
              />
            </div>
          </div>

          {/* Direct Wholesale Guarantees / Badges (Configured from Admin Settings) */}
          {settings?.showPdpBadges !== false && (
            (() => {
              const badgesList = (settings?.pdpBadges && settings.pdpBadges.length > 0)
                ? settings.pdpBadges.slice(0, 4)
                : [
                    { text: 'Doorstep Delivery Pan India', icon: 'truck' },
                    { text: '100% Quality Checked', icon: 'shield' },
                    { text: 'Easy Exchange Support', icon: 'returns' },
                    { text: 'Direct Wholesale Rates', icon: 'sparkles' },
                  ];

              if (badgesList.length === 0) return null;

              return (
                <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-4 text-xs text-slate-600">
                  {badgesList.map((badge, idx) => {
                    const iconKey = (badge.icon || 'truck').toLowerCase();
                    let iconEl = <Truck className="w-4 h-4 text-blue-600 shrink-0" />;

                    if (iconKey === 'shield') {
                      iconEl = <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />;
                    } else if (iconKey === 'returns' || iconKey === 'rotate') {
                      iconEl = <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />;
                    } else if (iconKey === 'sparkles' || iconKey === 'offer') {
                      iconEl = <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />;
                    } else if (iconKey === 'support' || iconKey === 'phone') {
                      iconEl = <Headphones className="w-4 h-4 text-rose-600 shrink-0" />;
                    } else if (iconKey === 'clock') {
                      iconEl = <Clock className="w-4 h-4 text-cyan-600 shrink-0" />;
                    }

                    return (
                      <div key={idx} className="flex items-center gap-2">
                        {iconEl}
                        <span>{badge.text}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          )}
        </div>
      </div>

      {/* Full Description & Specifications Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 space-y-6">
        <Heading as="h3" size="subheading" className="border-b border-slate-100 pb-4">
          Product Details & Specifications
        </Heading>
        <div className="prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed whitespace-pre-line">
          {description || 'No detailed description available for this item.'}
        </div>
      </div>

      {/* Related Products Section (Strictly 1 Row) */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="pt-2 sm:pt-4" aria-label="Related Products">
          {/* Section Header */}
          <SectionHeader
            title="Related Products"
            subtitle={category?.name ? `More popular items in ${category.name}` : undefined}
            icon={<Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-[#0066FF] text-[#0066FF]" />}
            iconBg="bg-blue-50 text-[#0066FF]"
            viewAllHref={category?.slug ? `/products?category=${category.slug}` : undefined}
            className="mb-2.5 sm:mb-3.5"
          />

          {/* 1 Row Products: Horizontal Swipeable Slider on mobile/tablet, 6-col grid on desktop */}
          <div className="flex lg:grid lg:grid-cols-6 gap-2.5 sm:gap-3.5 overflow-x-auto lg:overflow-visible scrollbar-none snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {relatedProducts.map((relProduct) => (
              <div
                key={relProduct._id}
                className="shrink-0 w-[155px] sm:w-[185px] md:w-[210px] lg:w-auto snap-start flex flex-col"
              >
                <ProductCard
                  product={relProduct}
                  whatsappNumber={whatsappPhone}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
