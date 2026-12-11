'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Home,
  LayoutGrid,
  Tag,
  ChevronDown,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Flame,
  PhoneCall,
  MessageCircle,
  Layers,
  Sparkles,
  Car,
  Cpu,
  Shield,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import Container from './Container';

const CATEGORY_ICONS = {
  'interior-accessories': Car,
  'car-electronics-gadgets': Cpu,
  'exterior-accessories': Shield,
  'lights-lighting': Lightbulb,
  'car-care-cleaning': Sparkles,
  'safety-emergency': ShieldAlert,
};

/**
 * Desktop Pill Search Bar inside Angled Dark Center Ribbon
 */
function DesktopSearchBar({ categories = [], className = '' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams?.get('category') || '');

  useEffect(() => {
    setSearchQuery(searchParams?.get('q') || '');
    setSelectedCategory(searchParams?.get('category') || '');
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);

    const target = params.toString() ? `/products?${params.toString()}` : '/products';
    router.push(target);
  };

  return (
    <form onSubmit={handleSubmit} className={`w-full ${className}`}>
      <div className="flex items-center w-full rounded-full bg-white p-1 shadow-md border border-slate-200/80">
        {/* All Categories Pill Select */}
        <div className="relative shrink-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs font-bold text-[var(--theme-text-primary)] bg-[var(--theme-gold-tint)] hover:bg-[var(--theme-gold-tint-hover)] rounded-full py-2 pl-3.5 pr-7 focus:outline-none cursor-pointer appearance-none truncate max-w-[140px] transition-colors"
            aria-label="Filter search by category"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id || cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-700 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Search Input */}
        <input
          type="text"
          placeholder="Search wholesale products, brands, SKUs"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-3.5 py-1.5 text-xs sm:text-[13px] text-[var(--theme-text-primary)] placeholder:text-slate-400 focus:outline-none bg-transparent min-w-0"
        />

        {/* Dark Search Submit Pill */}
        <button
          type="submit"
          aria-label="Search"
          className="bg-[var(--theme-secondary)] hover:bg-[var(--theme-primary)] text-white px-4 lg:px-5 py-2 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0 active:scale-95"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>
      </div>
    </form>
  );
}

/**
 * Mobile Pill Search Bar + Filter Trigger
 */
function MobileSearchBar({ onOpenFilter }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');

  useEffect(() => {
    setSearchQuery(searchParams?.get('q') || '');
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <div className="flex items-center gap-2 w-full pt-2">
      <form onSubmit={handleSubmit} className="flex-1 min-w-0">
        <div className="flex items-center w-full bg-slate-50/90 border border-slate-200/80 rounded-full px-3.5 py-2 focus-within:bg-white focus-within:border-[var(--theme-gold)] transition-all">
          <Search className="w-4 h-4 text-slate-600 shrink-0 mr-2" />
          <input
            type="text"
            placeholder="Search for wholesale products, brands, SKUs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
            aria-label="Search products"
          />
        </div>
      </form>

      <button
        type="button"
        onClick={onOpenFilter}
        className="w-9 h-9 rounded-full border border-[var(--theme-gold)] bg-white hover:bg-[var(--theme-gold-tint)] flex items-center justify-center shrink-0 text-slate-800 transition-colors active:scale-95 cursor-pointer"
        aria-label="Filter Categories"
        title="Browse Categories"
      >
        <SlidersHorizontal className="w-4 h-4" />
      </button>
    </div>
  );
}

/**
 * Desktop Navigation Bar + Single-Category Visual Dropdown
 * Clicking or hovering a category opens ONLY that category's subcategories & showcase card.
 */
function DesktopNavbarLinks({ categories = [], pathname }) {
  const [openSlug, setOpenSlug] = useState(null);
  const navWrapperRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navWrapperRef.current && !navWrapperRef.current.contains(e.target)) {
        setOpenSlug(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const navCategories = (categories || []).slice(0, 6);

  return (
    <div ref={navWrapperRef} className="relative">
      {/* Row 2: Dark Navigation Bar */}
      <div className="bg-[var(--theme-secondary)] border-b border-[var(--theme-gold)]/50">
        <Container className="overflow-visible">
          <nav className="flex items-center justify-between gap-2 py-1.5">
            {/* Left: Slanted Red HOME Button */}
            <Link
              href="/"
              className="header-slant-pill px-4 lg:px-5 py-2 rounded-md text-white text-xs font-extrabold uppercase tracking-wider shrink-0 inline-flex items-center"
            >
              <span className="header-slant-pill-content inline-flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5" />
                <span>HOME</span>
              </span>
            </Link>

            {/* Center: Category Links (Each opens ONLY its own dropdown) */}
            <div className="flex items-center justify-center gap-1 xl:gap-3 min-w-0">
              {navCategories.map((cat) => {
                const isOpen = openSlug === cat.slug;
                const IconComp = CATEGORY_ICONS[cat.slug] || Layers;
                const subcategories = Array.isArray(cat.subcategories) ? cat.subcategories : [];

                return (
                  <div
                    key={cat._id || cat.slug}
                    className="relative shrink-0"
                    onMouseEnter={() => setOpenSlug(cat.slug)}
                    onMouseLeave={() => setOpenSlug(null)}
                  >
                    <div className="inline-flex items-center">
                      <Link
                        href={`/products?category=${cat.slug}`}
                        onClick={() => setOpenSlug(null)}
                        className={`pl-2 xl:pl-3 pr-1 py-2 text-[11px] xl:text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                          isOpen
                            ? 'text-[var(--theme-primary-muted)]'
                            : 'text-white hover:text-[var(--theme-primary-muted)]'
                        }`}
                      >
                        {cat.name}
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenSlug(isOpen ? null : cat.slug);
                        }}
                        aria-label={`Toggle ${cat.name} subcategories`}
                        className="pr-2 xl:pr-3 pl-0.5 py-2 text-white/75 hover:text-[var(--theme-primary-muted)] cursor-pointer transition-colors"
                      >
                        <ChevronDown
                          className={`w-3 h-3 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[var(--theme-primary-muted)]' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Single Category Dropdown Card (ONLY for active category) */}
                    {isOpen && (
                      <div className="absolute left-0 top-full pt-1.5 z-50 w-[280px] sm:w-[300px] animate-in fade-in zoom-in-95 duration-150">
                        <div className="bg-[var(--theme-secondary)] p-2 rounded-2xl shadow-2xl border border-[var(--theme-gold)]">
                          <div className="bg-white rounded-xl border border-[var(--theme-gold-tint-hover)] p-3 space-y-2.5 bg-gradient-to-b from-white via-white to-[var(--theme-gold-tint)]/30">
                            {/* Top Dark Pill Header */}
                            <Link
                              href={`/products?category=${cat.slug}`}
                              onClick={() => setOpenSlug(null)}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--theme-secondary)] hover:bg-[var(--theme-primary)] text-white transition-colors"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <IconComp className="w-4 h-4 text-[var(--theme-primary-muted)] shrink-0" />
                                <span className="text-xs font-bold truncate">{cat.name}</span>
                              </div>
                              <span className="text-[10px] font-bold text-white/80 shrink-0">
                                All &rarr;
                              </span>
                            </Link>

                            {/* Subcategories of ONLY this category */}
                            <div className="space-y-1 max-h-[220px] overflow-y-auto px-0.5">
                              {subcategories.length > 0 ? (
                                subcategories.map((sub, idx) => {
                                  const subName = typeof sub === 'string' ? sub : sub.name;
                                  return (
                                    <Link
                                      key={idx}
                                      href={`/products?category=${cat.slug}&subcategory=${encodeURIComponent(subName)}`}
                                      onClick={() => setOpenSlug(null)}
                                      className="flex items-center gap-1.5 py-1 px-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-[var(--theme-primary)] hover:bg-[var(--theme-primary-subtle)] transition-colors group/item"
                                    >
                                      <ChevronRight className="w-3.5 h-3.5 text-[var(--theme-primary)] shrink-0 group-hover/item:translate-x-0.5 transition-transform" />
                                      <span className="truncate">{subName}</span>
                                    </Link>
                                  );
                                })
                              ) : (
                                <Link
                                  href={`/products?category=${cat.slug}`}
                                  onClick={() => setOpenSlug(null)}
                                  className="flex items-center gap-1.5 py-1 px-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-[var(--theme-primary)] hover:bg-[var(--theme-primary-subtle)] transition-colors"
                                >
                                  <ChevronRight className="w-3.5 h-3.5 text-[var(--theme-primary)] shrink-0" />
                                  <span>Browse All {cat.name}</span>
                                </Link>
                              )}
                            </div>

                            {/* Bottom Showcase Image for this category */}
                            {cat.image && (
                              <Link
                                href={`/products?category=${cat.slug}`}
                                onClick={() => setOpenSlug(null)}
                                className="block pt-1 border-t border-slate-100"
                              >
                                <div className="h-24 w-full flex items-center justify-center rounded-lg bg-white overflow-hidden">
                                  <img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="h-full w-auto object-contain hover:scale-105 transition-transform duration-300"
                                    loading="lazy"
                                  />
                                </div>
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Slanted Red HOT DEALS Button */}
            <Link
              href="/products?featured=true"
              className="header-slant-pill px-4 lg:px-5 py-2 rounded-md text-white text-xs font-extrabold uppercase tracking-wider shrink-0 inline-flex items-center"
            >
              <span className="header-slant-pill-content inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>HOT DEALS</span>
              </span>
            </Link>
          </nav>
        </Container>
      </div>
    </div>
  );
}

/**
 * Mobile Navigation Drawer (Exact Reference Layout)
 */
function MobileNavigationDrawer({ isOpen, onClose, categories = [], pathname, settings }) {
  const [expandedCategories, setExpandedCategories] = useState({});
  const [activeCategories, setActiveCategories] = useState(categories);

  useEffect(() => {
    if (categories && categories.length > 0) {
      setActiveCategories(categories);
    } else {
      fetch('/api/categories')
        .then((r) => r.json())
        .then((res) => {
          if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
            setActiveCategories(res.data);
          }
        })
        .catch(() => {});
    }
  }, [categories]);

  if (!isOpen) return null;

  const toggleCategory = (catId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const storeName = settings?.storeName || 'Bharat Wholesale';
  const helplinePhone = settings?.helplinePhone || '+919876543210';
  const waNumber = (settings?.whatsappNumber || '919876543210').replace(/[^0-9]/g, '');
  const socialLinks = settings?.socialLinks || {};

  const socialItems = [
    {
      name: 'Facebook',
      href: socialLinks.facebook || '#',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      href: socialLinks.instagram || '#',
      icon: (
        <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      href: socialLinks.youtube || '#',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: socialLinks.linkedin || '#',
      icon: (
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      name: 'X',
      href: socialLinks.twitter || '#',
      icon: (
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Dark Backdrop (Right side visible) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        aria-hidden="true"
      />

      {/* Left-Side Partial-Width Drawer (Leaves right side open) */}
      <aside className="relative z-10 w-[76%] max-w-[295px] h-full bg-white rounded-r-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-left duration-250">
        {/* Top Header: Centered Logo + Tagline + Close X */}
        <div className="relative px-4 pt-3.5 pb-2 flex items-center justify-center shrink-0">
          <Link href="/" onClick={onClose} className="flex flex-col items-center justify-center">
            {settings?.storeLogo ? (
              <img
                src={settings.storeLogo}
                alt={storeName}
                className="h-9 w-auto object-contain max-w-[150px]"
              />
            ) : (
              <span className="font-black text-lg tracking-wider uppercase text-[var(--theme-secondary)] leading-none">
                {storeName}
              </span>
            )}
            {settings?.storeTagline && (
              <span className="text-[9px] font-semibold italic text-slate-600 mt-0.5">
                {settings.storeTagline}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 p-1.5 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>

        {/* Centered Gold Trust Pill */}
        <div className="px-3 pb-2.5 flex justify-center shrink-0">
          <Link
            href="/products"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--theme-gold-tint)] border border-[var(--theme-gold-tint-hover)] text-slate-900 text-[11px] font-bold shadow-2xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-slate-900 fill-slate-900/10 shrink-0" />
            <span>100% Genuine Products</span>
            <ChevronRight className="w-3 h-3 text-slate-700" />
          </Link>
        </div>

        {/* Scrollable Menu Body */}
        <div className="flex-1 overflow-y-auto px-3 pb-2.5 space-y-1">
          {/* Home Active Pill Row */}
          <Link
            href="/"
            onClick={onClose}
            className={`flex items-center justify-between px-3 py-2 rounded-full text-xs font-bold transition-all ${
              pathname === '/'
                ? 'bg-gradient-to-r from-[var(--theme-gold-tint)] to-[var(--theme-gold-tint)]/30 text-slate-950'
                : 'text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Home className="w-4 h-4 text-slate-900 fill-slate-900/15" />
              <span>Home</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
          </Link>

          {/* Categories List */}
          <div className="divide-y divide-slate-100">
            {activeCategories.map((cat) => {
              const IconComp = CATEGORY_ICONS[cat.slug] || Car;
              const hasSubcategories = Array.isArray(cat.subcategories) && cat.subcategories.length > 0;
              const isExpanded = Boolean(expandedCategories[cat._id]);

              return (
                <div key={cat._id || cat.slug} className="py-0.5">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/products?category=${cat.slug}`}
                      onClick={onClose}
                      className="flex-1 flex items-center gap-2.5 px-3 py-2 text-[11px] font-bold text-slate-900 hover:text-[var(--theme-primary)] truncate"
                    >
                      <IconComp className="w-3.5 h-3.5 text-slate-900 shrink-0" />
                      <span className="truncate">{cat.name}</span>
                    </Link>

                    {hasSubcategories ? (
                      <button
                        type="button"
                        onClick={() => toggleCategory(cat._id)}
                        className="px-2.5 py-2 text-slate-700 hover:text-[var(--theme-primary)] cursor-pointer shrink-0"
                        aria-label={`Expand ${cat.name}`}
                      >
                        <ChevronRight
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-90 text-[var(--theme-primary)]' : ''
                          }`}
                        />
                      </button>
                    ) : (
                      <Link
                        href={`/products?category=${cat.slug}`}
                        onClick={onClose}
                        className="px-2.5 py-2 text-slate-700 shrink-0"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>

                  {hasSubcategories && isExpanded && (
                    <div className="ml-8 mr-3 mb-2 pl-3 border-l-2 border-[var(--theme-gold-tint-hover)] space-y-1">
                      {cat.subcategories.map((sub, idx) => {
                        const subName = typeof sub === 'string' ? sub : sub.name;
                        return (
                          <Link
                            key={idx}
                            href={`/products?category=${cat.slug}&subcategory=${encodeURIComponent(subName)}`}
                            onClick={onClose}
                            className="flex items-center justify-between py-1.5 px-2 text-xs font-semibold text-slate-700 hover:text-[var(--theme-primary)] rounded-lg hover:bg-slate-50"
                          >
                            <span className="truncate">{subName}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 2x2 Trust Feature Grid */}
          <div className="pt-2 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 flex flex-col items-center text-center gap-1">
              <Truck className="w-4 h-4 text-slate-900" />
              <span className="text-[11px] font-bold text-slate-900 leading-tight">
                Pan-India Delivery
              </span>
              <span className="text-[10px] text-slate-500 leading-tight">Fast Dispatch</span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 flex flex-col items-center text-center gap-1">
              <Headphones className="w-4 h-4 text-slate-900" />
              <span className="text-[11px] font-bold text-slate-900 leading-tight">
                24x7
              </span>
              <span className="text-[10px] text-slate-500 leading-tight">Support</span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 flex flex-col items-center text-center gap-1">
              <ShieldCheck className="w-4 h-4 text-slate-900" />
              <span className="text-[11px] font-bold text-slate-900 leading-tight">
                Wholesale Rates
              </span>
              <span className="text-[10px] text-slate-500 leading-tight">Quality Checked</span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 flex flex-col items-center text-center gap-1">
              <RotateCcw className="w-4 h-4 text-slate-900" />
              <span className="text-[11px] font-bold text-slate-900 leading-tight">
                Easy Exchange
              </span>
              <span className="text-[10px] text-slate-500 leading-tight">7 Days Support</span>
            </div>
          </div>
        </div>

        {/* Bottom Sticky Action Row + Social Media Icons */}
        <div className="px-4 pt-2.5 pb-4 bg-white border-t border-slate-100 space-y-3 shrink-0">
          {/* WhatsApp (Green) & Call Us (Gold) */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-[var(--theme-whatsapp)] hover:bg-[var(--theme-whatsapp-hover)] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`tel:${helplinePhone}`}
              className="py-2.5 px-3 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Us</span>
            </a>
          </div>

          {/* Follow Us + 5 Dark Circular Social Media Icons */}
          <div className="text-center space-y-2">
            <span className="block text-xs font-bold text-slate-900">Follow Us</span>
            <div className="flex items-center justify-center gap-2.5">
              {socialItems.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.href}
                  target={soc.href !== '#' ? '_blank' : undefined}
                  rel={soc.href !== '#' ? 'noopener noreferrer' : undefined}
                  aria-label={soc.name}
                  title={soc.name}
                  className="w-8 h-8 rounded-full bg-[var(--theme-secondary)] hover:bg-[var(--theme-primary)] text-white flex items-center justify-center transition-colors shadow-2xs"
                >
                  {soc.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

/**
 * Mobile Bottom Navigation Dock
 */
function MobileBottomNavigation({ pathname, settings }) {
  const isHomeActive = pathname === '/';
  const isDealsActive =
    pathname === '/products' &&
    typeof window !== 'undefined' &&
    window.location.search.includes('featured');
  const waNumber = (settings?.whatsappNumber || '919876543210').replace(/[^0-9]/g, '');

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-2xl md:hidden px-3 pt-1.5 pb-2 select-none"
      aria-label="Mobile Navigation Dock"
    >
      <div className="flex items-center justify-between relative max-w-md mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            isHomeActive
              ? 'text-[var(--theme-primary)] font-bold'
              : 'text-slate-600 hover:text-slate-900 font-medium'
          }`}
        >
          <Home className={`w-5 h-5 ${isHomeActive ? 'fill-current' : ''}`} />
          <span className="text-[10px] mt-1 leading-none tracking-tight">Home</span>
        </Link>

        <Link
          href="/categories"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === '/categories'
              ? 'text-[var(--theme-primary)] font-bold'
              : 'text-slate-600 hover:text-slate-900 font-medium'
          }`}
        >
          <LayoutGrid className={`w-5 h-5 ${pathname === '/categories' ? 'fill-current' : ''}`} />
          <span className="text-[10px] mt-1 leading-none tracking-tight">Categories</span>
        </Link>

        <div className="relative -mt-6 flex flex-col items-center group shrink-0 px-2">
          <Link
            href="/products"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-white shadow-xl shadow-[var(--theme-primary-glow)] flex items-center justify-center border-3 border-white active:scale-95 transition-all"
            aria-label="Shop All Products"
          >
            <ShoppingBag className="w-5 h-5 stroke-[2]" />
          </Link>
          <span className="text-[10px] font-black text-[var(--theme-primary)] mt-0.5 tracking-tight">
            Catalog
          </span>
        </div>

        <Link
          href="/products?featured=true"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            isDealsActive
              ? 'text-[var(--theme-primary)] font-bold'
              : 'text-slate-600 hover:text-slate-900 font-medium'
          }`}
        >
          <Tag className={`w-5 h-5 ${isDealsActive ? 'fill-current' : ''}`} />
          <span className="text-[10px] mt-1 leading-none tracking-tight">Deals</span>
        </Link>

        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center flex-1 py-1 transition-colors text-emerald-600 hover:text-emerald-700 font-semibold"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-[10px] mt-1 leading-none tracking-tight">WhatsApp</span>
        </a>
      </div>
    </nav>
  );
}

/**
 * Main Navbar Component (Exact Reference Architecture in Red Theme)
 */
export default function Navbar({ settings, categories = [] }) {
  const pathname = usePathname();
  const [isTopBarDismissed, setIsTopBarDismissed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('topBarDismissed') === 'true') {
      setIsTopBarDismissed(true);
    }
  }, []);

  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const storeName = settings?.storeName || 'Bharat Wholesale';
  const helplinePhone = settings?.helplinePhone || '+919876543210';
  const waNumber = (settings?.whatsappNumber || '919876543210').replace(/[^0-9]/g, '');

  const handleDismissTopBar = () => {
    setIsTopBarDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('topBarDismissed', 'true');
    }
  };

  const showTopBar = settings?.showTopBar !== false;
  const topBarLeft = settings?.topBarLeft || 'Pan-India Wholesale Dispatch';
  const topBarCenter = settings?.topBarCenter || '100% Genuine Quality Checked';
  const topBarRight = settings?.topBarRight || 'Direct Manufacturer Pricing';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        {/* 1. ROW 1: DESKTOP FLAGSHIP HEADER (Exact Reference S-Curved Center Ribbon + Shining Golden Metallic Trim) */}
        <div className="hidden md:block relative bg-white overflow-hidden">
          {/* Exact S-Curved Dark Center Ribbon + Continuous Shining Golden Metallic Trim SVG */}
          <svg
            viewBox="0 0 1440 68"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <linearGradient id="headerGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--theme-gold-dark)" />
                <stop offset="22%" stopColor="var(--theme-gold-shine)" />
                <stop offset="35%" stopColor="var(--theme-gold)" />
                <stop offset="50%" stopColor="var(--theme-gold-shine)" />
                <stop offset="65%" stopColor="var(--theme-gold)" />
                <stop offset="78%" stopColor="var(--theme-gold-shine)" />
                <stop offset="100%" stopColor="var(--theme-gold-dark)" />
              </linearGradient>
              <filter id="goldGlow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#f59e0b" floodOpacity="0.55" />
              </filter>
            </defs>
            {/* Dark Center S-Curved Ribbon */}
            <path
              d="M 275 0 C 312 0, 322 63, 368 63 L 1072 63 C 1118 63, 1128 0, 1165 0 Z"
              fill="var(--theme-secondary)"
            />
            {/* Continuous Shining Metallic Gold Trim Along Bottom & Both S-Curves */}
            <path
              d="M 0 65 L 368 65 C 322 65, 312 1.5, 275 1.5 M 368 65 L 1072 65 M 1072 65 C 1118 65, 1128 1.5, 1165 1.5 M 1072 65 L 1440 65"
              fill="none"
              stroke="url(#headerGoldTrim)"
              strokeWidth="2.8"
              filter="url(#goldGlow)"
            />
          </svg>

          <Container className="relative z-10">
            <div className="flex items-center justify-between gap-4 lg:gap-6 min-h-[66px]">
              {/* Left Wing: Brand Logo */}
              <Link href="/" className="flex items-center gap-2 py-2 group shrink-0 min-w-[170px] lg:min-w-[210px]">
                {settings?.storeLogo ? (
                  <img
                    src={settings.storeLogo}
                    alt={storeName}
                    className="h-10 lg:h-11 w-auto object-contain max-w-[175px] transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex flex-col">
                    <span className="font-black text-xl lg:text-2xl tracking-wider uppercase text-[var(--theme-secondary)] leading-none">
                      {storeName}
                    </span>
                    {settings?.storeTagline && (
                      <span className="text-[9px] font-bold tracking-[0.18em] text-slate-500 uppercase mt-0.5">
                        {settings.storeTagline}
                      </span>
                    )}
                  </div>
                )}
              </Link>

              {/* Center Search Pill inside S-Curved Dark Ribbon */}
              <div className="flex-1 max-w-2xl px-4 lg:px-8 py-2">
                <Suspense fallback={<div className="w-full h-9 bg-white/20 rounded-full animate-pulse" />}>
                  <DesktopSearchBar categories={categories} />
                </Suspense>
              </div>

              {/* Right Wing: Divider + Call Us + WhatsApp + Support */}
              <div className="flex items-center justify-end gap-2.5 py-2 shrink-0 min-w-[220px] lg:min-w-[260px]">
                <span className="hidden lg:inline-block w-px h-6 bg-slate-200 mr-0.5" aria-hidden="true" />

                <a
                  href={`tel:${helplinePhone}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-[var(--theme-primary-subtle)] text-slate-900 text-xs font-bold transition-all"
                  title="Call Wholesale Helpline"
                >
                  <PhoneCall className="w-4 h-4 text-[var(--theme-primary)]" />
                  <span>Call Us</span>
                </a>

                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--theme-whatsapp)] hover:bg-[var(--theme-whatsapp-hover)] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
                  title="Enquire on WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>

                <Link
                  href="/contact"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 hover:text-[var(--theme-primary)] transition-all"
                  title="Contact & Support"
                  aria-label="Contact & Support"
                >
                  <Headphones className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </Container>
        </div>

        {/* 3. ROW 2: DARK NAVIGATION BAR + FULL-WIDTH 6-COLUMN MEGA-MENU */}
        <div className="hidden md:block relative z-40">
          <Suspense fallback={null}>
            <DesktopNavbarLinks categories={categories} pathname={pathname} />
          </Suspense>
        </div>

        {/* 3. MOBILE HEADER (< md) - Exact Reference Design */}
        <div className="md:hidden bg-white px-3 pt-2.5 pb-2.5 border-b border-slate-200/80">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
            <div className="flex items-center justify-start">
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(true)}
                className="w-10 h-10 rounded-full bg-slate-100/90 hover:bg-slate-200/80 text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Open mobile menu"
              >
                <Menu className="w-5 h-5 stroke-[2.2]" />
              </button>
            </div>

            <div className="flex items-center justify-center px-2">
              <Link href="/" className="flex flex-col items-center justify-center shrink-0">
                {settings?.storeLogo ? (
                  <img
                    src={settings.storeLogo}
                    alt={storeName}
                    className="h-10 sm:h-11 w-auto object-contain max-w-[165px]"
                  />
                ) : (
                  <span className="font-black text-base tracking-wider uppercase text-[var(--theme-secondary)] leading-none truncate max-w-[170px]">
                    {storeName}
                  </span>
                )}
              </Link>
            </div>

            <div className="flex items-center justify-end gap-1.5">
              <a
                href={`tel:${helplinePhone}`}
                className="w-9 h-9 rounded-full bg-slate-100/90 text-[var(--theme-secondary)] flex items-center justify-center transition-colors"
                aria-label="Call Us"
                title="Call Wholesale Helpline"
              >
                <PhoneCall className="w-4 h-4 fill-current" />
              </a>

              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-slate-100/90 flex items-center justify-center"
                aria-label="WhatsApp"
                title="Enquire on WhatsApp"
              >
                <span className="w-6 h-6 rounded-full bg-[var(--theme-whatsapp)] text-white flex items-center justify-center shadow-2xs">
                  <MessageCircle className="w-3.5 h-3.5" />
                </span>
              </a>

              <Link
                href="/products"
                className="relative w-9 h-9 rounded-full bg-slate-100/90 text-[var(--theme-secondary)] flex items-center justify-center transition-colors"
                aria-label="Browse Products"
                title="Browse Wholesale Catalog"
              >
                <ShoppingCart className="w-4 h-4 stroke-[2]" />
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[var(--theme-primary)] text-white text-[9px] font-black flex items-center justify-center shadow-2xs">
                  0
                </span>
              </Link>
            </div>
          </div>

          <Suspense fallback={null}>
            <MobileSearchBar onOpenFilter={() => setIsMobileDrawerOpen(true)} />
          </Suspense>
        </div>
      </header>

      <MobileBottomNavigation pathname={pathname} settings={settings} />

      <MobileNavigationDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        categories={categories}
        pathname={pathname}
        settings={settings}
      />
    </>
  );
}
