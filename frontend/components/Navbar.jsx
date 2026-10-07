'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Search, Phone, MessageCircle, Truck, RotateCcw, ShieldCheck, Flame, X } from 'lucide-react';
import Container from './Container';

/**
 * Client component to render Search input synced with URL search params.
 */
function NavbarSearchBar({ className = '', isMobile = false }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams?.get('q') || '');

  // Keep search box in sync with URL
  useEffect(() => {
    setSearchQuery(searchParams?.get('q') || '');
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/products');
    }
  };

  if (isMobile) {
    return (
      <form onSubmit={handleSearchSubmit} className={className}>
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search for products, brands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-full py-2 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1 top-1 bottom-1 px-3 rounded-full bg-[#0066FF] text-white flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSearchSubmit} className={className}>
      <div className="relative w-full">
        <input
          type="text"
          placeholder="Search for products, brands and more..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-50 border border-slate-300 rounded-full py-2.5 pl-5 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent focus:bg-white transition-all text-slate-900 placeholder:text-slate-400 shadow-inner"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-1 top-1 bottom-1 px-4 rounded-full bg-[#0066FF] text-white flex items-center justify-center hover:bg-[#0052cc] transition-colors shadow-sm cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}

/**
 * Client sub-nav component that detects active category & deal links accurately.
 */
function NavbarSubNav({ categories = [], pathname }) {
  const searchParams = useSearchParams();
  const currentCategory = searchParams?.get('category') || '';
  const currentSearch = searchParams?.get('q') || '';

  // "All Products" is active ONLY when on /products without a category filter or search query
  const isAllProductsActive = pathname === '/products' && !currentCategory && !currentSearch;

  return (
    <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2.5 scrollbar-none text-xs font-semibold text-slate-700">
      {/* Home link */}
      <Link
        href="/"
        className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${pathname === '/'
          ? 'text-[#0066FF] bg-blue-50 font-bold'
          : 'hover:text-[#0066FF] hover:bg-slate-50'
          }`}
      >
        Home
      </Link>

      {/* Deals link with Fire icon */}
      <Link
        href="/section/todays-best-deals"
        className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1 ${pathname.includes('/section/todays-best-deals')
          ? 'text-[#0066FF] bg-blue-50 font-bold'
          : 'text-rose-600 hover:bg-rose-50'
          }`}
      >
        <Flame className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
        <span>Today's Deals</span>
      </Link>

      {/* All Products */}
      <Link
        href="/products"
        className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${isAllProductsActive
          ? 'text-[#0066FF] bg-blue-50 font-bold'
          : 'hover:text-[#0066FF] hover:bg-slate-50'
          }`}
      >
        All Products
      </Link>

      {/* Dynamic Categories from DB */}
      {categories.map((cat) => {
        const isActive = pathname === '/products' && currentCategory === cat.slug;

        return (
          <Link
            key={cat._id}
            href={`/products?category=${cat.slug}`}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${isActive
              ? 'text-[#0066FF] bg-blue-50 font-bold'
              : 'text-slate-600 hover:text-[#0066FF] hover:bg-slate-50'
              }`}
          >
            {cat.name}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Static fallback for SSR & Suspense
 */
function SubNavFallback({ categories = [], pathname }) {
  return (
    <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2.5 scrollbar-none text-xs font-semibold text-slate-700">
      <Link
        href="/"
        className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${pathname === '/' ? 'text-[#0066FF] bg-blue-50 font-bold' : 'hover:text-[#0066FF]'
          }`}
      >
        Home
      </Link>
      <Link
        href="/section/todays-best-deals"
        className="px-3 py-1.5 rounded-lg whitespace-nowrap text-rose-600 flex items-center gap-1"
      >
        <Flame className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
        <span>Today's Deals</span>
      </Link>
      <Link
        href="/products"
        className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${pathname === '/products' ? 'text-[#0066FF] bg-blue-50 font-bold' : 'hover:text-[#0066FF]'
          }`}
      >
        All Products
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat._id}
          href={`/products?category=${cat.slug}`}
          className="px-3 py-1.5 rounded-lg whitespace-nowrap text-slate-600 hover:text-[#0066FF]"
        >
          {cat.name}
        </Link>
      ))}
    </nav>
  );
}

export default function Navbar({ settings, categories = [] }) {
  const pathname = usePathname();

  // Strictly do not render storefront navbar on admin pages
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const storeName = settings?.storeName || 'DeopersIndia';
  const whatsappNum = settings?.whatsappNumber || '919876543210';
  const callPhone = settings?.helplinePhone || '+919876543210';
  const cleanPhone = whatsappNum.replace(/[^0-9]/g, '');

  const [isTopBarDismissed, setIsTopBarDismissed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('topBarDismissed') === 'true') {
      setIsTopBarDismissed(true);
    }
  }, []);

  const handleDismissTopBar = () => {
    setIsTopBarDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('topBarDismissed', 'true');
    }
  };

  const showTopBar = settings?.showTopBar !== false;
  const topBarLeft = settings?.topBarLeft || 'Free Shipping on Orders Above ₹499';
  const topBarCenter = settings?.topBarCenter || 'Easy Returns | 7 Days Return Policy';
  const topBarRight = settings?.topBarRight || '100% Secure Payments';

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      {/* 1. Top Announcement Bar (Admin Managed) */}
      {showTopBar && !isTopBarDismissed && (
        <div className="bg-[#0B1528] text-slate-200 text-xs sm:text-[13px] py-2 sm:py-2.5 transition-all">
          <Container className="flex items-center justify-between gap-3 sm:gap-4">
            {/* Announcements List - All 3 Items Visible on Mobile & Desktop */}
            <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-1.5 md:gap-4">
              {/* Left: Free Shipping */}
              <div className="flex items-center gap-2 font-medium text-slate-200">
                <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0066FF] shrink-0" />
                <span className="leading-tight">{topBarLeft}</span>
              </div>

              {/* Center: Easy Returns (Visible on all screens) */}
              <div className="flex items-center gap-2 font-medium text-slate-300">
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                <span className="leading-tight">{topBarCenter}</span>
              </div>

              {/* Right: 100% Secure Payments */}
              <div className="flex items-center gap-2 font-medium text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFB800] shrink-0" />
                <span className="leading-tight">{topBarRight}</span>
              </div>
            </div>

            {/* Cross (Close) Dismiss Button */}
            <button
              type="button"
              onClick={handleDismissTopBar}
              aria-label="Close Announcement Bar"
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all shrink-0 self-start md:self-center"
              title="Close announcement"
            >
              <X className="w-4 h-4" />
            </button>
          </Container>
        </div>
      )}

      {/* 2. Main Navigation Header */}
      <Container className="py-3">
        <div className="flex items-center justify-between gap-4 lg:gap-8">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            {settings?.storeLogo ? (
              <img
                src={settings.storeLogo}
                alt={storeName}
                className="h-10 w-auto object-contain max-w-[150px]"
              />
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#0066FF] text-white flex items-center justify-center font-extrabold text-xl shadow-md group-hover:scale-105 transition-transform tracking-tighter">
                  DI
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-xl tracking-tight text-[#0B1528] group-hover:text-[#0066FF] transition-colors leading-tight">
                    {storeName}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 tracking-wider">
                    {settings?.storeTagline || 'Shop Smart • Live Better'}
                  </span>
                </div>
              </div>
            )}
          </Link>

          {/* Desktop Search Bar */}
          <Suspense fallback={
            <div className="flex-1 max-w-2xl hidden md:flex items-center relative">
              <input
                type="text"
                placeholder="Search for products, brands and more..."
                className="w-full bg-slate-50 border border-slate-300 rounded-full py-2.5 pl-5 pr-14 text-sm"
                disabled
              />
            </div>
          }>
            <NavbarSearchBar className="flex-1 max-w-2xl hidden md:flex items-center relative" />
          </Suspense>

          {/* Right Direct Actions: WhatsApp Quick Order & Helpline */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Helpline (Desktop) */}
            <a
              href={`tel:${callPhone}`}
              className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-full transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>{callPhone}</span>
            </a>

            {/* Direct WhatsApp Ordering Button */}
            <a
              href={`https://wa.me/${cleanPhone}?text=Hello%20${encodeURIComponent(storeName)}!%20I%20would%20like%20to%20place%20an%20order.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#128c7e] text-white px-4 py-2 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span className="hidden sm:inline">Order on WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <Suspense fallback={null}>
          <NavbarSearchBar className="mt-3 md:hidden" isMobile />
        </Suspense>
      </Container>

      {/* 3. Sub-Navigation Bar (Horizontal Category & Deal Links) */}
      <div className="border-t border-slate-100 bg-white">
        <Container>
          <Suspense fallback={
            <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2.5 scrollbar-none text-xs font-semibold text-slate-700">
              <Link href="/" className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#0066FF] bg-blue-50 font-bold">
                Home
              </Link>
            </nav>
          }>
            <NavbarSubNav categories={categories} pathname={pathname} />
          </Suspense>
        </Container>
      </div>
    </header>
  );
}
