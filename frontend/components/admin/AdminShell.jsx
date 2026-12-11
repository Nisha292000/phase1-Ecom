'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Layers,
  Image as ImageIcon,
  Flame,
  Palette,
  FileText,
  Lock,
  ExternalLink,
  LogOut,
  Menu,
  X,
  MessageSquare,
  Video,
  ShoppingBag,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

const NAV_GROUPS = [
  {
    group: 'Main',
    items: [
      { label: 'Dashboard Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Catalog & Storefront',
    items: [
      { label: 'Products Catalog', href: '/admin/products', icon: Package, iconColor: 'text-emerald-400' },
      { label: 'Categories', href: '/admin/categories', icon: Layers, iconColor: 'text-cyan-400' },
      { label: 'Special Sections', href: '/admin/sections', icon: Flame, iconColor: 'text-rose-400' },
      { label: 'Shoppable Videos', href: '/admin/videos', icon: Video, iconColor: 'text-pink-400' },
      { label: 'Banners Manager', href: '/admin/banners', icon: ImageIcon, iconColor: 'text-amber-400' },
    ],
  },
  {
    group: 'Inquiries',
    items: [
      { label: 'Inquiries & Messages', href: '/admin/contacts', icon: MessageSquare, iconColor: 'text-yellow-400' },
    ],
  },
  {
    group: 'Settings & CMS',
    items: [
      { label: 'Pages & Policies', href: '/admin/pages', icon: FileText, iconColor: 'text-teal-400' },
      { label: 'Store Customization', href: '/admin/settings', icon: Palette, iconColor: 'text-purple-400' },
      { label: 'Security & Password', href: '/admin/security', icon: Lock, iconColor: 'text-slate-400' },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [storeName, setStoreName] = useState('Store Admin');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // If on login page, skip layout chrome completely
  const isLoginPage = pathname === '/admin/login';

  // Check Authentication Guard on Mount
  useEffect(() => {
    if (isLoginPage) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    const userStr = typeof window !== 'undefined' ? localStorage.getItem('adminUser') : null;

    if (!token) {
      router.replace('/admin/login');
      return;
    }

    if (userStr) {
      try {
        setAdminUser(JSON.parse(userStr));
      } catch (e) {
        console.error(e);
      }
    }

    setIsAuthenticated(true);

    // Fetch lightweight store name for header (cached in RAM)
    fetch(`${API_BASE_URL}/settings`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.data?.storeName) setStoreName(res.data.storeName);
      })
      .catch(() => {});
  }, [isLoginPage, router]);

  // Auto close mobile drawer on route change
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    }
    router.replace('/admin/login');
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  // Prevent flicker during initial token verification
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400 text-xs font-semibold">
        Verifying Admin Session...
      </div>
    );
  }

  const currentTitle = NAV_ITEMS.find((item) => pathname.startsWith(item.href))?.label || 'Admin Control Panel';

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row antialiased text-slate-800">
      {/* ========================================================
          MOBILE TOP BAR (Visible only on screens < md)
          ======================================================== */}
      <header className="md:hidden bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-sm">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm leading-tight text-white">{storeName}</span>
            <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
              Store Manager
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
          aria-label="Toggle Navigation Menu"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
        >
          {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* ========================================================
          ADMIN SIDEBAR:
          - Desktop (md:): Fixed sticky to top of screen (h-screen)
          - Mobile (< md): Slide-out drawer toggleable via hamburger
          ======================================================== */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 border-r border-slate-800 flex flex-col justify-between shrink-0
          transition-transform duration-300 ease-in-out md:translate-x-0 md:sticky md:top-0 md:h-screen md:overflow-y-auto scrollbar-none
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="flex flex-col flex-1">
          {/* Sidebar Header / Logo */}
          <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <h2 className="font-extrabold text-sm text-white truncate max-w-[140px]">
                  {storeName}
                </h2>
                <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider block">
                  Store Manager Active
                </span>
              </div>
            </div>

            {/* Mobile Close Button inside sidebar */}
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sidebar Nav Links with Grouped Hierarchy */}
          <nav className="p-3 sm:p-4 space-y-4 text-xs font-semibold flex-1 overflow-y-auto scrollbar-none">
            {NAV_GROUPS.map((group) => (
              <div key={group.group} className="space-y-1">
                <div className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500/90 mb-1">
                  {group.group}
                </div>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md font-bold'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${item.iconColor || ''}`} />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 space-y-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-all"
          >
            <span>View Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/40 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ========================================================
          MAIN CONTENT AREA (Full Width - Persistent Sub-Routing)
          ======================================================== */}
      <main className="flex-1 p-6 sm:p-10 w-full space-y-8 overflow-y-auto">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight capitalize">
              {currentTitle}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Logged in as: <span className="font-semibold text-slate-700">{adminUser?.email || 'admin@store.com'}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Catalog Online</span>
            </span>
          </div>
        </div>

        {/* Dynamic Route Children (Only the requested page body mounts and fetches its own API!) */}
        {children}
      </main>
    </div>
  );
}
