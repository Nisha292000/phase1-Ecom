'use client';

import React, { useState } from 'react';
import { PlusCircle, Pencil, Trash2, Save, X, Flame, Search, ArrowUpDown, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { API_BASE_URL } from '@/lib/api';
import CommonImage from '../CommonImage';


export default function AdminSpecialSectionsTab({
  specialSections = [],
  products = [],
  onRefresh,
  getAuthHeaders,
  setNotification,
}) {
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    subtitle: '',
    badgeText: "Today's Best Deals",
    maxProductsOnHome: 6,
    startDate: '',
    endDate: '',
    displayOrder: 1,
    isActive: true,
    items: [], // [{ product: productId, sequence: 1 }]
  });

  const handleStartAdd = () => {
    setEditingSectionId(null);
    setForm({
      title: '',
      slug: '',
      subtitle: '',
      badgeText: "Today's Best Deals",
      maxProductsOnHome: 6,
      startDate: '',
      endDate: '',
      displayOrder: specialSections.length + 1,
      isActive: true,
      items: [],
    });
    setIsFormOpen(true);
  };

  // Helper to cleanly sort by sequence and assign continuous 1, 2, 3...
  const reindexItems = (itemsList) => {
    return [...itemsList]
      .sort((a, b) => (Number(a.sequence) || 0) - (Number(b.sequence) || 0))
      .map((it, idx) => ({
        ...it,
        sequence: idx + 1,
      }));
  };

  const handleStartEdit = (section) => {
    setEditingSectionId(section._id);
    const rawItems = (section.items || []).map((it) => ({
      product: it.product?._id || it.product,
      sequence: it.sequence || 1,
    }));
    const mappedItems = reindexItems(rawItems);

    setForm({
      title: section.title || '',
      slug: section.slug || '',
      subtitle: section.subtitle || '',
      badgeText: section.badgeText || "Today's Best Deals",
      maxProductsOnHome: section.maxProductsOnHome || 6,
      startDate: section.startDate ? section.startDate.slice(0, 10) : '',
      endDate: section.endDate ? section.endDate.slice(0, 10) : '',
      displayOrder: section.displayOrder !== undefined ? section.displayOrder : 1,
      isActive: section.isActive !== false,
      items: mappedItems,
    });
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setEditingSectionId(null);
    setIsFormOpen(false);
  };

  // Toggle product selection in items array with automatic re-indexing
  const handleToggleProduct = (prodId) => {
    const existingIndex = form.items.findIndex((it) => it.product === prodId);
    if (existingIndex > -1) {
      // Remove product and re-index remaining items to 1..N without gaps
      const remaining = form.items.filter((it) => it.product !== prodId);
      const reindexed = reindexItems(remaining);
      setForm({ ...form, items: reindexed });
    } else {
      // Add product to the end of the sequence (cleanly N + 1)
      const currentItems = reindexItems(form.items);
      const nextSequence = currentItems.length + 1;
      setForm({
        ...form,
        items: [...currentItems, { product: prodId, sequence: nextSequence }],
      });
    }
  };

  // Update sequence number for a selected product
  const handleSequenceChange = (prodId, seq) => {
    const num = Math.max(1, parseInt(seq, 10) || 1);
    const updated = form.items.map((it) =>
      it.product === prodId ? { ...it, sequence: num } : it
    );
    setForm({ ...form, items: updated });
  };

  // Re-order and normalize sequence numbers on blur
  const handleBlurReindex = () => {
    setForm((prev) => ({ ...prev, items: reindexItems(prev.items) }));
  };

  const handleAutoResequence = () => {
    setForm((prev) => ({ ...prev, items: reindexItems(prev.items) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setNotification({ type: 'error', message: 'Section title is required' });
      return;
    }

    try {
      const url = editingSectionId
        ? `${API_BASE_URL}/special-sections/${editingSectionId}`
        : `${API_BASE_URL}/special-sections`;
      const method = editingSectionId ? 'PUT' : 'POST';

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        subtitle: form.subtitle.trim(),
        badgeText: form.badgeText.trim() || "Today's Best Deals",
        maxProductsOnHome: Number(form.maxProductsOnHome) || 6,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        displayOrder: Number(form.displayOrder) || 1,
        isActive: Boolean(form.isActive),
        items: reindexItems(form.items),
      };

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setNotification({
          type: 'success',
          message: editingSectionId
            ? 'Special section updated successfully!'
            : 'New special section created successfully!',
        });
        handleCancel();
        if (onRefresh) onRefresh();
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      } else {
        setNotification({ type: 'error', message: data.message || 'Operation failed' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this special section?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/special-sections/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Special section deleted successfully' });
        if (onRefresh) onRefresh();
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  const getStatusBadge = (sec) => {
    if (!sec.isActive) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">Inactive</span>;
    }
    const now = new Date();
    if (sec.startDate && new Date(sec.startDate) > now) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Scheduled</span>;
    }
    if (sec.endDate && new Date(sec.endDate) < now) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">Expired</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Live</span>;
  };

  const filteredProducts = products.filter((p) =>
    p.title?.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Special Showcase Sections</h2>
          <p className="text-xs text-slate-500">
            Configure curated deal sections like "Today's Best Deals" with product sequences and home display limits.
          </p>
        </div>

        {!isFormOpen && (
          <button
            onClick={handleStartAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold text-xs shadow-xs active:scale-95 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Special Section</span>
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-md animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editingSectionId ? `Edit Section: ${form.title}` : 'Create New Special Section'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Set home page maximum display count and handpick products with exact sequence numbers (1, 2, 3...).
              </p>
            </div>
            <button
              type="button"
              onClick={handleCancel}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Section Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm({
                    ...form,
                    title: val,
                    slug: !editingSectionId ? val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : form.slug,
                  });
                }}
                placeholder="e.g. Today's Best Deals"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
            </div>

            {/* URL Slug */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                URL Slug (/section/slug) *
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().trim() })}
                placeholder="todays-best-deals"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-mono font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
            </div>

            {/* Subtitle */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Subtitle / Tagline
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="e.g. Grab our most popular deals with instant direct ordering"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
            </div>

            {/* Max Products on Home Page */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Max Products to Show on Home Page *
              </label>
              <input
                type="number"
                min="1"
                max="50"
                required
                value={form.maxProductsOnHome}
                onChange={(e) => setForm({ ...form, maxProductsOnHome: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-[#0066FF] focus:ring-2 focus:ring-[#0066FF] focus:bg-white"
              />
              <span className="text-[10px] text-slate-400">
                e.g. if set to 6 or 10, only that many products show on Home, rest show on "View All Deals"
              </span>
            </div>

            {/* Start Date */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Start Date (Schedule From)
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
              <span className="text-[10px] text-slate-400">Leave blank for immediate activation</span>
            </div>

            {/* End Date */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                End Date (Auto-Expires On)
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
              <span className="text-[10px] text-slate-400">Leave blank to run indefinitely</span>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3 pt-2 md:col-span-2">
              <input
                type="checkbox"
                id="isActiveSection"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 rounded text-[#0066FF] focus:ring-[#0066FF]"
              />
              <label htmlFor="isActiveSection" className="text-xs font-bold text-slate-800 cursor-pointer">
                Section Is Active (Visible to Customers)
              </label>
            </div>
          </div>

          {/* Product Sequence & Selection Manager */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Select Products & Define Sequence (1, 2, 3...)
                </h4>
                <p className="text-xs text-slate-500">
                  {form.items.length} products selected. The sequence number determines the exact display order on the storefront.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {form.items.length > 1 && (
                  <button
                    type="button"
                    onClick={handleAutoResequence}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-all shrink-0"
                    title="Auto re-index all selected products as 1, 2, 3..."
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Auto-Sequence (1..{form.items.length})
                  </button>
                )}

                {/* Product Search */}
                <div className="relative w-full sm:w-60">
                  <input
                    type="text"
                    placeholder="Filter available products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs focus:ring-2 focus:ring-[#0066FF] text-slate-900"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* Products Picker Grid */}
            <div className="border border-slate-200 rounded-2xl max-h-80 overflow-y-auto divide-y divide-slate-100 bg-slate-50/50">
              {filteredProducts.map((prod) => {
                const selectedItem = form.items.find((it) => it.product === prod._id);
                const isSelected = Boolean(selectedItem);

                return (
                  <div
                    key={prod._id}
                    className={`p-3 flex items-center justify-between gap-4 transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-100/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleProduct(prod._id)}
                        className="w-4 h-4 rounded text-[#0066FF] focus:ring-[#0066FF] cursor-pointer"
                      />
                      <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0">
                        <CommonImage
                          src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                          alt={prod.title}
                          wrapperClassName="w-full h-full"
                          objectFit="contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-800 truncate">
                          {prod.title}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          ₹{(prod.basePrice || 0).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Sequence Input (Only visible when checked) */}
                    {isSelected && (
                      <div className="flex items-center gap-2 shrink-0">
                        <label className="text-[11px] font-bold text-slate-600">
                          Sequence:
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={selectedItem.sequence}
                          onChange={(e) => handleSequenceChange(prod._id, e.target.value)}
                          onBlur={handleBlurReindex}
                          className="w-16 bg-white border border-blue-300 rounded-lg px-2 py-1 text-xs font-bold text-center text-[#0066FF] focus:ring-2 focus:ring-[#0066FF]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold text-xs shadow-xs active:scale-95 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{editingSectionId ? 'Update Section' : 'Create Section'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Special Sections Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Title & Slug</th>
                <th className="py-3.5 px-4">Home Limit</th>
                <th className="py-3.5 px-4">Total Products</th>
                <th className="py-3.5 px-4">Schedule Dates</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {specialSections.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                    No special sections created. Click 'Create Special Section' to start.
                  </td>
                </tr>
              ) : (
                specialSections.map((sec) => (
                  <tr key={sec._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <Flame className="w-4 h-4 text-rose-500 fill-rose-500" />
                        <span>{sec.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        /section/{sec.slug}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#0066FF] border border-blue-100">
                        {sec.maxProductsOnHome || 6} on Home
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      {sec.items?.length || 0} Products
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {sec.startDate || sec.endDate ? (
                        <div className="space-y-0.5">
                          {sec.startDate && <div>From: {sec.startDate.slice(0, 10)}</div>}
                          {sec.endDate && <div>To: {sec.endDate.slice(0, 10)}</div>}
                        </div>
                      ) : (
                        <span className="text-slate-400">Always Active</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {getStatusBadge(sec)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/section/${sec.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0066FF] hover:bg-blue-50 transition-colors"
                          title="View Live Section"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleStartEdit(sec)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit Section"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(sec._id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
