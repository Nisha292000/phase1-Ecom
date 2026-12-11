'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function Footer({ settings }) {
  const pathname = usePathname();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Strictly do not render storefront footer on admin pages
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const storeName = settings?.storeName || 'DriveHub';

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setIsSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setIsSubscribed(false), 4000);
    }
  };

  return (
    <footer className="hidden md:block bg-[var(--theme-secondary)] text-slate-300 mt-4 sm:mt-6 border-t border-slate-800">
      {/* Main Footer Links */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 lg:gap-6">
          {/* 1. Brand Column */}
          <div className="lg:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group">
              {settings?.storeLogo ? (
                <div className="flex items-center gap-2">
                  <img
                    src={settings.storeLogo}
                    alt={storeName}
                    className="h-9 sm:h-10 w-auto object-contain max-w-[160px]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ) : (
                <div className="flex flex-col">
                  <span className="font-black text-2xl tracking-tight text-white leading-none">
                    DRIVE<span className="text-[var(--theme-primary)]">HUB</span>
                  </span>
                  <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mt-0.5">
                    {settings?.storeTagline || 'CAR ACCESSORIES & SHOWROOM'}
                  </span>
                </div>
              )}
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed">
              {settings?.footerAbout ||
                'Your premium destination for genuine car accessories, interior upgrades, smart electronics and detailing essentials.'}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-2 pt-2">
              {/* Facebook */}
              <a
                href={settings?.socialLinks?.facebook || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[var(--theme-primary)] hover:text-white text-slate-400 flex items-center justify-center transition-all"
                aria-label="Facebook"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href={settings?.socialLinks?.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[var(--theme-primary)] hover:text-white text-slate-400 flex items-center justify-center transition-all"
                aria-label="Instagram"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href={settings?.socialLinks?.youtube || 'https://youtube.com'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[var(--theme-primary)] hover:text-white text-slate-400 flex items-center justify-center transition-all"
                aria-label="YouTube"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* Twitter / X */}
              <a
                href={settings?.socialLinks?.twitter || 'https://x.com'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[var(--theme-primary)] hover:text-white text-slate-400 flex items-center justify-center transition-all"
                aria-label="Twitter / X"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* 2. Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold tracking-tight">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-slate-400 hover:text-white transition-colors">
                  All Accessories
                </Link>
              </li>
              <li>
                <Link href="/products?featured=true" className="text-slate-400 hover:text-white transition-colors">
                  Today's Best Deals
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Car Accessories Categories */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold tracking-tight">Categories</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/products?category=interior-accessories" className="text-slate-400 hover:text-white transition-colors">
                  Interior Accessories
                </Link>
              </li>
              <li>
                <Link href="/products?category=exterior-accessories" className="text-slate-400 hover:text-white transition-colors">
                  Exterior Accessories
                </Link>
              </li>
              <li>
                <Link href="/products?category=car-electronics-gadgets" className="text-slate-400 hover:text-white transition-colors">
                  Car Electronics & Gadgets
                </Link>
              </li>
              <li>
                <Link href="/products?category=lights-lighting" className="text-slate-400 hover:text-white transition-colors">
                  Lights & Lighting
                </Link>
              </li>
              <li>
                <Link href="/products?category=car-care-cleaning" className="text-slate-400 hover:text-white transition-colors">
                  Car Care & Detailing
                </Link>
              </li>
              <li>
                <Link href="/products?category=safety-emergency" className="text-slate-400 hover:text-white transition-colors">
                  Safety & Emergency
                </Link>
              </li>
            </ul>
          </div>

          {/* 4. Customer Care */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold tracking-tight">Customer Care</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/contact"
                  className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 font-medium"
                >
                  <Mail className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
                  <span>Contact Us & Inquiries</span>
                </Link>
              </li>
              <li>
                <a
                  href={`tel:${settings?.helplinePhone || '+91 12345 67890'}`}
                  className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[var(--theme-primary)]" />
                  <span>Help Center: {settings?.helplinePhone || '+91 12345 67890'}</span>
                </a>
              </li>
              <li>
                <span className="text-slate-400">7 Days Return & Replacement</span>
              </li>
              <li>
                <span className="text-slate-400">Doorstep Express Delivery</span>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-400 hover:text-[var(--theme-primary)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="text-slate-400 hover:text-[var(--theme-primary)] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* 5. Newsletter Subscription Box */}
          <div className="lg:col-span-1 space-y-3">
            <h4 className="text-white text-sm font-bold tracking-tight">Subscribe to Our Newsletter</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get the latest updates, deals and offers straight to your inbox.
            </p>
            {isSubscribed ? (
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800 p-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4" />
                <span>Thank you for subscribing!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--theme-primary)]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-white font-bold text-xs rounded-xl shrink-0 transition-colors shadow-sm cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Payment Partners Bar */}
      <div className="border-t border-slate-800/80 bg-black/40 py-4">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {storeName}. All Rights Reserved.</p>

          {/* Payment Cards and Security Badge */}
          <div className="flex items-center flex-wrap gap-2.5">
            <span className="px-2 py-1 bg-white text-slate-800 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              VISA
            </span>
            <span className="px-2 py-1 bg-white text-[var(--theme-primary)] font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              Mastercard
            </span>
            <span className="px-2 py-1 bg-white text-slate-800 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              RuPay
            </span>
            <span className="px-2 py-1 bg-white text-slate-800 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              UPI
            </span>
            <span className="px-2 py-1 bg-white text-slate-800 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              NetBanking
            </span>
            <div className="flex items-center gap-1 text-slate-300 font-semibold text-[11px] ml-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Secure Payments</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
