'use client';

import React, { useState, useEffect } from 'react';
import { PlusCircle, Pencil, Trash2, Save, X, ExternalLink, Calendar, Image as ImageIcon } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import ImageUploadField from './ImageUploadField';
import CommonImage from '../CommonImage';

export default function AdminBannersTab({
  banners = [],
  onRefresh,
  getAuthHeaders,
  setNotification,
}) {
  const [localBanners, setLocalBanners] = useState(banners);
  useEffect(() => {
    setLocalBanners(banners);
  }, [banners]);

  const [editingBannerId, setEditingBannerId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterLocation, setFilterLocation] = useState('all');

  const [form, setForm] = useState({
    title: '',
    image: '',
    location: 'top',
    redirectUrl: '/products',
    startDate: '',
    endDate: '',
    displayOrder: 1,
    isActive: true,
  });

  const handleStartAdd = () => {
    setEditingBannerId(null);
    setForm({
      title: '',
      image: '',
      location: 'top',
      redirectUrl: '/products',
      startDate: '',
      endDate: '',
      displayOrder: banners.length + 1,
      isActive: true,
    });
    setIsFormOpen(true);
  };

  const handleStartEdit = (banner) => {
    setEditingBannerId(banner._id);
    setForm({
      title: banner.title || '',
      image: banner.image || '',
      location: banner.location || 'top',
      redirectUrl: banner.redirectUrl || '/products',
      startDate: banner.startDate ? banner.startDate.slice(0, 10) : '',
      endDate: banner.endDate ? banner.endDate.slice(0, 10) : '',
      displayOrder: banner.displayOrder !== undefined ? banner.displayOrder : 1,
      isActive: banner.isActive !== false,
    });
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setEditingBannerId(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image.trim()) {
      setNotification({ type: 'error', message: 'Banner image URL is required' });
      return;
    }

    try {
      const url = editingBannerId
        ? `${API_BASE_URL}/banners/${editingBannerId}`
        : `${API_BASE_URL}/banners`;
      const method = editingBannerId ? 'PUT' : 'POST';

      const payload = {
        title: form.title,
        image: form.image.trim(),
        location: form.location,
        redirectUrl: form.redirectUrl.trim() || '/products',
        startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        displayOrder: Number(form.displayOrder) || 1,
        isActive: Boolean(form.isActive),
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
          message: editingBannerId ? 'Banner updated successfully!' : 'New banner added successfully!',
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
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      setLocalBanners((prev) => prev.filter((b) => b._id !== id));
      const res = await fetch(`${API_BASE_URL}/banners/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Banner deleted successfully' });
        if (onRefresh) onRefresh();
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  const getStatusBadge = (b) => {
    if (!b.isActive) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">Inactive</span>;
    }
    const now = new Date();
    if (b.startDate && new Date(b.startDate) > now) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Scheduled</span>;
    }
    if (b.endDate && new Date(b.endDate) < now) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">Expired</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Live</span>;
  };

  const filteredBanners = localBanners.filter((b) => {
    if (filterLocation === 'all') return true;
    if (filterLocation === 'spotlight-1') return b.location === 'spotlight-1' || b.location === 'spotlight';
    return b.location === filterLocation;
  });

  return (
    <div className="space-y-6">
      {/* Top Action & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterLocation('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'all'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Banners ({banners.length})
          </button>
          <button
            onClick={() => setFilterLocation('top')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'top'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Top Hero Slider ({banners.filter((b) => b.location === 'top').length})
          </button>
          <button
            onClick={() => setFilterLocation('middle')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'middle'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Middle Banners ({banners.filter((b) => b.location === 'middle').length})
          </button>
          <button
            onClick={() => setFilterLocation('bottom')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'bottom'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Bottom / Pre-Catalog ({banners.filter((b) => b.location === 'bottom').length})
          </button>
          <button
            onClick={() => setFilterLocation('spotlight-1')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'spotlight-1'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Spotlight 1 ({banners.filter((b) => b.location === 'spotlight-1' || b.location === 'spotlight').length})
          </button>
          <button
            onClick={() => setFilterLocation('spotlight-2')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'spotlight-2'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Spotlight 2 - Interior ({banners.filter((b) => b.location === 'spotlight-2').length})
          </button>
          <button
            onClick={() => setFilterLocation('mobile-hero')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterLocation === 'mobile-hero'
                ? 'bg-[#0066FF] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Mobile Hero ({banners.filter((b) => b.location === 'mobile-hero').length})
          </button>
        </div>

        {!isFormOpen && (
          <button
            onClick={handleStartAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold text-xs shadow-xs active:scale-95 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Banner</span>
          </button>
        )}
      </div>

      {/* Add / Edit Form Modal / Card */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-md animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editingBannerId ? 'Edit Creative Banner' : 'Add New Pure Image Banner'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Banners are pure image creatives with start/end schedule dates and direct clickable links.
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
            {/* Banner Title / Alt */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Banner Title / Alt Description
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Diwali Mega Sale 70% Off"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
            </div>

            {/* Location Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Banner Location *
              </label>
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              >
                <option value="top">Top Banner (Hero Slider / Carousel)</option>
                <option value="middle">Middle Banner (1 Large Left + 2 Stacked Right)</option>
                <option value="bottom">Pre-Catalog Promotional Banners (Before Explore Catalog - 2 Banners)</option>
                <option value="spotlight-1">Spotlight 1 (Top Auto-Slider - After Latest Arrivals)</option>
                <option value="spotlight-2">Spotlight 2 (Above Interior Luxury & Comfort Section)</option>
                <option value="mobile-hero">Mobile Hero Slider (Only for Mobile Screen - Auto Slide)</option>
              </select>
              {form.location === 'middle' && (
                <p className="text-[11px] text-blue-600 font-medium">
                  💡 <strong>Tip for Middle Banners:</strong> Order #1 = Large Banner (Left), Order #2 = Top-Right Banner, Order #3 = Bottom-Right Banner.
                </p>
              )}
              {form.location === 'bottom' && (
                <p className="text-[11px] text-emerald-600 font-medium">
                  💡 <strong>Pre-Catalog Banners:</strong> Exactly 2 dynamic promotional banners displayed directly before &quot;Explore All Car Accessories&quot;.
                </p>
              )}
              {(form.location === 'spotlight-1' || form.location === 'spotlight') && (
                <p className="text-[11px] text-indigo-600 font-medium">
                  💡 <strong>Spotlight 1 (Top Scroller):</strong> Displayed after Latest Arrivals. Displays 2 banners on mobile and auto-scrolls on laptop. Enter product URL (e.g. <code>/product/slug</code>) into Redirect URL.
                </p>
              )}
              {form.location === 'spotlight-2' && (
                <p className="text-[11px] text-amber-700 font-medium">
                  💡 <strong>Spotlight 2 (Interior Luxury Scroller):</strong> Displayed directly above the &quot;Interior Luxury &amp; Comfort&quot; section. Upload square/portrait creative banners with product backlinks.
                </p>
              )}
              {form.location === 'mobile-hero' && (
                <p className="text-[11px] text-rose-600 font-medium">
                  💡 <strong>Mobile Hero Slider:</strong> Auto-sliding hero banners shown strictly on mobile screens (without vehicle filter). Enter product or offer link in Redirect URL.
                </p>
              )}
            </div>

            {/* Banner Creative Image */}
            <div className="md:col-span-2">
              <ImageUploadField
                label="Banner Creative Image"
                sublabel="Upload creative banner image (auto-compressed & cloud-optimized) or paste an image URL"
                required={true}
                multiple={false}
                maxWidth={1400}
                maxHeight={700}
                folder="ecommerce/banners"
                value={form.image}
                onChange={(img) => setForm({ ...form, image: img })}
              />
            </div>

            {/* Click Redirect URL */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Click Redirect URL
              </label>
              <input
                type="text"
                value={form.redirectUrl}
                onChange={(e) => setForm({ ...form, redirectUrl: e.target.value })}
                placeholder="/products or /section/todays-best-deals"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
            </div>

            {/* Display Order */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Display Order Sequence (1, 2, 3...)
              </label>
              <input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#0066FF] focus:bg-white text-slate-900"
              />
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
              <span className="text-[10px] text-slate-400">
                Leave blank to activate immediately
              </span>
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
              <span className="text-[10px] text-slate-400">
                Leave blank to run indefinitely without expiry
              </span>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="isActiveBanner"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 rounded text-[#0066FF] focus:ring-[#0066FF]"
              />
              <label htmlFor="isActiveBanner" className="text-xs font-bold text-slate-800 cursor-pointer">
                Banner Is Active (Published)
              </label>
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
              <span>{editingBannerId ? 'Update Banner' : 'Create Banner'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Banners Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Preview</th>
                <th className="py-3.5 px-4">Title / Alt</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Schedule Dates</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredBanners.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                    No banners found for this filter. Click 'Add New Banner' to create one.
                  </td>
                </tr>
              ) : (
                filteredBanners.map((banner) => (
                  <tr key={banner._id} className="hover:bg-slate-50/60 transition-colors">
                    {/* Thumbnail */}
                    <td className="py-3 px-4">
                      <div className="w-20 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <CommonImage
                          src={banner.image}
                          alt={banner.title}
                          wrapperClassName="w-full h-full"
                          objectFit="cover"
                        />
                      </div>
                    </td>

                    {/* Title */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 max-w-xs truncate">
                        {banner.title || 'Untitled Banner'}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono truncate">
                        Link: {banner.redirectUrl}
                      </div>
                    </td>

                    {/* Location Badge */}
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          banner.location === 'top'
                            ? 'bg-blue-100 text-blue-800'
                            : banner.location === 'middle'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {banner.location === 'top' && 'Top (Slider)'}
                        {banner.location === 'middle' && 'Middle (1 Large + 2 Stacked)'}
                        {banner.location === 'bottom' && 'Bottom (60-40)'}
                      </span>
                    </td>

                    {/* Order */}
                    <td className="py-3 px-4 font-bold text-slate-700">
                      #{banner.displayOrder || 1}
                    </td>

                    {/* Schedule */}
                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                      {banner.startDate || banner.endDate ? (
                        <div className="space-y-0.5">
                          {banner.startDate && <div>From: {banner.startDate.slice(0, 10)}</div>}
                          {banner.endDate && <div>To: {banner.endDate.slice(0, 10)}</div>}
                        </div>
                      ) : (
                        <span className="text-slate-400">Always Active</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      {getStatusBadge(banner)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleStartEdit(banner)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit Banner"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(banner._id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Banner"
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
