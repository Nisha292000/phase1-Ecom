'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Shield, Sparkles, ExternalLink, Save, CheckCircle2 } from 'lucide-react';
import { useToast, showErrorToast, showSuccessToast, ButtonSpinner } from '../common';
import { API_BASE_URL } from '../../lib/api';

const AVAILABLE_PAGES = [
  {
    slug: 'terms-and-conditions',
    name: 'Terms & Conditions',
    icon: FileText,
    color: 'blue',
    previewUrl: '/terms-and-conditions',
  },
  {
    slug: 'privacy-policy',
    name: 'Privacy Policy',
    icon: Shield,
    color: 'emerald',
    previewUrl: '/privacy-policy',
  },
  {
    slug: 'about-us',
    name: 'About Us',
    icon: Sparkles,
    color: 'amber',
    previewUrl: '/about',
  },
];

export default function AdminPagesTab() {
  const { toast } = useToast();
  const [selectedSlug, setSelectedSlug] = useState('terms-and-conditions');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    badgeText: '',
    content: '',
    isActive: true,
  });

  // Fetch page content when selected slug changes
  useEffect(() => {
    let isMounted = true;

    async function loadPage() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/pages/${selectedSlug}`);
        const json = await res.json();
        if (isMounted && json.data) {
          setFormData({
            title: json.data.title || '',
            subtitle: json.data.subtitle || '',
            badgeText: json.data.badgeText || '',
            content: json.data.content || '',
            isActive: json.data.isActive !== undefined ? json.data.isActive : true,
          });
        }
      } catch (err) {
        if (isMounted) {
          showErrorToast(toast, err, 'Failed to load page content');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadPage();

    return () => {
      isMounted = false;
    };
  }, [selectedSlug, toast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      const res = await fetch(`${API_BASE_URL}/pages/${selectedSlug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Failed to update page');
      }

      showSuccessToast(toast, `${formData.title || 'Page'} updated successfully! Cache cleared.`);
    } catch (err) {
      showErrorToast(toast, err, 'Update Failed');
    } finally {
      setSaving(false);
    }
  };

  // Instant toggle status handler (auto-saves on switch click)
  const handleToggleStatus = async (newStatus) => {
    setFormData((prev) => ({ ...prev, isActive: newStatus }));

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      const res = await fetch(`${API_BASE_URL}/pages/${selectedSlug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({
          ...formData,
          isActive: newStatus,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Failed to update page status');
      }

      const pageName = currentPageMeta?.name || 'Page';
      if (newStatus) {
        showSuccessToast(toast, `${pageName} is now LIVE on storefront!`);
      } else {
        showSuccessToast(toast, `${pageName} is now DISABLED (Hidden from storefront).`);
      }
    } catch (err) {
      setFormData((prev) => ({ ...prev, isActive: !newStatus }));
      showErrorToast(toast, err, 'Status Update Failed');
    }
  };

  const currentPageMeta = AVAILABLE_PAGES.find((p) => p.slug === selectedSlug);

  return (
    <div className="space-y-6">
      {/* Top Description Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Store Content & Legal Pages Manager
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure Terms & Conditions, Privacy Policy, and About Us. All content is saved directly to MongoDB and updates live on the storefront.
          </p>
        </div>

        {currentPageMeta && (
          <a
            href={currentPageMeta.previewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0"
          >
            <span>View Live Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Page Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {AVAILABLE_PAGES.map((page) => {
          const Icon = page.icon;
          const isSelected = selectedSlug === page.slug;

          return (
            <button
              key={page.slug}
              type="button"
              onClick={() => setSelectedSlug(page.slug)}
              className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-600 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">{page.name}</p>
                <p className="text-[11px] text-slate-500 font-mono truncate">/{page.slug}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Editor Form */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
            <ButtonSpinner size="md" />
            <p className="text-xs font-medium">Loading page details from database...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Page Main Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Terms & Conditions"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all bg-white"
                />
              </div>

              {/* Badge Text */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Top Pill Badge Text
                </label>
                <input
                  type="text"
                  value={formData.badgeText}
                  onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                  placeholder="e.g. Customer Data Protection"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all bg-white"
                />
              </div>
            </div>

            {/* Subtitle */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Page Subtitle / Tagline
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="e.g. Effective for all customers of DeopersIndia"
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all bg-white"
              />
            </div>

            {/* Page Content Multi-Line Editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Page Content (Live from DB)
                </label>
                <span className="text-[11px] text-slate-400">
                  Formatted text / paragraphs supported
                </span>
              </div>
              <textarea
                rows={14}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write or paste your page policy paragraphs here. If left empty, the page will show an 'Under Update' message on the storefront..."
                className="w-full px-4 py-3 text-sm rounded-2xl border border-slate-200 focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-sans leading-relaxed bg-slate-50/50"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Tip: Use line breaks between paragraphs. This text will render directly on the public storefront.
              </p>
            </div>

            {/* Status Toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-800">Page Status</p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      formData.isActive
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-100 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {formData.isActive ? 'Active (Live on Store)' : 'Disabled (Hidden from Store)'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {formData.isActive
                    ? 'Page content is live and visible to customers on the storefront.'
                    : 'Page content is hidden from customers. Storefront will display a "Temporarily Inactive" notice.'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={currentPageMeta?.previewUrl || `/${selectedSlug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 rounded-lg hover:border-blue-300 transition-all"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => handleToggleStatus(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <ButtonSpinner size="sm" text="Saving to Database..." />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save {currentPageMeta?.name}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
