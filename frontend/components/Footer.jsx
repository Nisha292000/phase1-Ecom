'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Phone,
  MessageCircle,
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

  const storeName = settings?.storeName || 'DeopersIndia';
  const whatsappNum = settings?.whatsappNumber || '919876543210';
  const cleanPhone = whatsappNum.replace(/[^0-9]/g, '');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setIsSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setIsSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-[#0B1528] text-slate-300 mt-4 sm:mt-6 border-t border-slate-800">
      {/* Main Footer Links */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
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
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#0066FF] text-white flex items-center justify-center font-extrabold text-lg tracking-tighter">
                    DI
                  </div>
                  <div className="flex flex-col">
                    <span className="font-extrabold text-lg tracking-tight text-white leading-tight">
                      {storeName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {settings?.storeTagline || 'Shop Smart • Live Better'}
                    </span>
                  </div>
                </div>
              )}
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed">
              {settings?.footerAbout ||
                'Your one-stop destination for the best products at the best prices. Shop with confidence and enjoy a seamless experience.'}
            </p>

            {/* Social Icons (Crisp SVGs) */}
            <div className="flex items-center gap-2 pt-2">
              {/* Facebook */}
              <a
                href={settings?.socialLinks?.facebook || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#0066FF] hover:text-white text-slate-400 flex items-center justify-center transition-all"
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
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#0066FF] hover:text-white text-slate-400 flex items-center justify-center transition-all"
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
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#0066FF] hover:text-white text-slate-400 flex items-center justify-center transition-all"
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
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#0066FF] hover:text-white text-slate-400 flex items-center justify-center transition-all"
                aria-label="Twitter / X"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href={settings?.socialLinks?.linkedin || 'https://linkedin.com'}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-[#0066FF] hover:text-white text-slate-400 flex items-center justify-center transition-all"
                aria-label="LinkedIn"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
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
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/section/todays-best-deals" className="text-slate-400 hover:text-white transition-colors">
                  Today's Best Deals
                </Link>
              </li>
              <li>
                <a
                  href={`https://wa.me/${cleanPhone}?text=Hello!%20I%20have%20an%20enquiry.`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          {/* 3. Categories */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold tracking-tight">Categories</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/products?category=mobiles" className="text-slate-400 hover:text-white transition-colors">
                  Mobiles
                </Link>
              </li>
              <li>
                <Link href="/products?category=laptops" className="text-slate-400 hover:text-white transition-colors">
                  Laptops
                </Link>
              </li>
              <li>
                <Link href="/products?category=electronics" className="text-slate-400 hover:text-white transition-colors">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/products?category=home-kitchen" className="text-slate-400 hover:text-white transition-colors">
                  Home & Kitchen
                </Link>
              </li>
              <li>
                <Link href="/products?category=fashion" className="text-slate-400 hover:text-white transition-colors">
                  Fashion
                </Link>
              </li>
            </ul>
          </div>

          {/* 4. Customer Care (Includes Privacy Policy & Terms and Conditions) */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold tracking-tight">Customer Care</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href={`tel:${settings?.helplinePhone || '+919876543210'}`}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Help Center: {settings?.helplinePhone || '+919876543210'}
                </a>
              </li>
              <li>
                <span className="text-slate-400">7 Days Return & Replacement</span>
              </li>
              <li>
                <span className="text-slate-400">Doorstep Express Delivery</span>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-400 hover:text-[#0066FF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="text-slate-400 hover:text-[#0066FF] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* 5. Newsletter Subscription Box (Matching Screenshot) */}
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
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#0066FF]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold text-xs rounded-xl shrink-0 transition-colors shadow-sm"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Payment Partners Bar (Matching Screenshot) */}
      <div className="border-t border-slate-800/80 bg-[#070e1c] py-4">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {storeName}. All Rights Reserved.</p>

          {/* Payment Cards and Security Badge */}
          <div className="flex items-center flex-wrap gap-2.5">
            <span className="px-2 py-1 bg-white text-blue-900 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              VISA
            </span>
            <span className="px-2 py-1 bg-white text-red-600 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              Mastercard
            </span>
            <span className="px-2 py-1 bg-white text-teal-700 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              RuPay
            </span>
            <span className="px-2 py-1 bg-white text-orange-600 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              UPI
            </span>
            <span className="px-2 py-1 bg-white text-sky-600 font-extrabold text-[10px] rounded tracking-wider shadow-xs">
              Paytm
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
