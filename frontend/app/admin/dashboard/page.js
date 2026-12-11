'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Layers,
  PhoneCall,
  PlusCircle,
  Palette,
  ExternalLink,
  ImageIcon,
  Flame,
  FileText,
  Lock,
  ArrowRight,
  TrendingUp,
  Users,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import { CardSkeleton, ButtonSpinner } from '@/components/common';
import CommonImage from '@/components/CommonImage';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    whatsappNumber: '',
    storeName: '',
  });
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        setLoading(true);
        const [resProducts, resCategories, resSettings] = await Promise.all([
          fetch(`${API_BASE_URL}/products?limit=5&admin=true`).then((r) => r.json()).catch(() => ({ total: 0, data: [] })),
          fetch(`${API_BASE_URL}/categories`).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(`${API_BASE_URL}/settings`).then((r) => r.json()).catch(() => ({ data: null })),
        ]);

        if (isMounted) {
          setStats({
            totalProducts: resProducts?.total || resProducts?.data?.length || 0,
            totalCategories: resCategories?.data?.length || 0,
            whatsappNumber: resSettings?.data?.whatsappNumber || '919876543210',
            storeName: resSettings?.data?.storeName || 'Bharat Wholesale',
          });
          setRecentProducts(resProducts?.data || []);
        }
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
        </div>
        <CardSkeleton lines={5} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 3 Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Link
          href="/admin/products"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2 hover:border-blue-300 transition-all block group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Live Products
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{stats.totalProducts}</div>
          <p className="text-xs text-slate-500">Active catalog items with variants</p>
        </Link>

        <Link
          href="/admin/categories"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2 hover:border-blue-300 transition-all block group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Active Categories
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-blue-600">{stats.totalCategories}</div>
          <p className="text-xs text-slate-500">Categorized catalog collections</p>
        </Link>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              WhatsApp Helpline
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <PhoneCall className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-600 truncate">
            +{stats.whatsappNumber}
          </div>
          <p className="text-xs text-slate-500">Order receiving & support phone</p>
        </div>
      </div>

      {/* Quick Actions Hub */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Quick Store Actions</h3>
          <p className="text-xs text-slate-500">Jump straight into specific store management sections</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/admin/products"
            className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 hover:bg-blue-100/70 text-left transition-all group block"
          >
            <PlusCircle className="w-5 h-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-sm text-slate-900">Manage Products</div>
            <p className="text-xs text-slate-500 mt-1">Publish footwear, apparel or perfumes with custom sizes</p>
          </Link>

          <Link
            href="/admin/categories"
            className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 hover:bg-emerald-100/70 text-left transition-all group block"
          >
            <Layers className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-sm text-slate-900">Manage Categories</div>
            <p className="text-xs text-slate-500 mt-1">Create and sort product categories with custom icons</p>
          </Link>

          <Link
            href="/admin/pages"
            className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 hover:bg-purple-100/70 text-left transition-all group block"
          >
            <FileText className="w-5 h-5 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
            <div className="font-bold text-sm text-slate-900">Pages & Policies</div>
            <p className="text-xs text-slate-500 mt-1">Edit Terms, Privacy Policy & About Us dynamically</p>
          </Link>
        </div>
      </div>

      {/* Recent Products Preview */}
      {recentProducts.length > 0 && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recently Added Products</h3>
              <p className="text-xs text-slate-500">Latest items active in your storefront catalog</p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              <span>View All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentProducts.map((p) => (
              <div key={p._id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden relative shrink-0">
                    <CommonImage
                      src={p.images?.[0] || ''}
                      alt={p.title}
                      wrapperClassName="w-full h-full"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{p.title}</p>
                    <p className="text-[11px] text-slate-400 font-medium">
                      {p.category?.name || 'Unassigned'} • ₹{p.basePrice}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/product/${p.slug}`}
                    target="_blank"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
