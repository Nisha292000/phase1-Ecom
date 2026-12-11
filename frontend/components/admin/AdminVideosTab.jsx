'use client';

import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Pencil,
  Trash2,
  Save,
  X,
  Video,
  Play,
  Package,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import ImageUploadField from './ImageUploadField';
import { useToast, showSuccessToast, showErrorToast } from '@/components/common';

export default function AdminVideosTab({
  videos = [],
  onRefresh,
  getAuthHeaders,
}) {
  const { toast } = useToast();
  const [localVideos, setLocalVideos] = useState(videos);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    setLocalVideos(videos);
  }, [videos]);

  // Load product catalog for attachment selector
  useEffect(() => {
    async function loadCatalog() {
      try {
        setLoadingProducts(true);
        const res = await fetch(`${API_BASE_URL}/products?limit=100`, {
          headers: getAuthHeaders(),
        });
        const json = await res.json();
        setProducts(json.data || []);
      } catch (e) {
        console.error('Failed to load products for video attachment:', e);
      } finally {
        setLoadingProducts(false);
      }
    }
    loadCatalog();
  }, []);

  const [editingVideoId, setEditingVideoId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    videoUrl: '',
    thumbnail: '',
    product: '',
    badgeText: 'Trending',
    duration: '0:30',
    displayOrder: 1,
    isActive: true,
  });

  const handleStartAdd = () => {
    setEditingVideoId(null);
    setForm({
      title: '',
      videoUrl: '',
      thumbnail: '',
      product: products[0]?._id || '',
      badgeText: 'Trending',
      duration: '0:30',
      displayOrder: localVideos.length + 1,
      isActive: true,
    });
    setProductSearch('');
    setIsFormOpen(true);
  };

  const handleStartEdit = (item) => {
    setEditingVideoId(item._id);
    setForm({
      title: item.title || '',
      videoUrl: item.videoUrl || '',
      thumbnail: item.thumbnail || '',
      product: item.product?._id || item.product || '',
      badgeText: item.badgeText || 'Featured',
      duration: item.duration || '0:30',
      displayOrder: item.displayOrder !== undefined ? item.displayOrder : 1,
      isActive: item.isActive !== false,
    });
    setProductSearch('');
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setEditingVideoId(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showErrorToast(toast, 'Video title is required');
      return;
    }
    if (!form.videoUrl.trim()) {
      showErrorToast(toast, 'Video URL is required');
      return;
    }
    if (!form.product) {
      showErrorToast(toast, 'Please attach a product to this video');
      return;
    }

    try {
      setSaving(true);
      const url = editingVideoId
        ? `${API_BASE_URL}/videos/${editingVideoId}`
        : `${API_BASE_URL}/videos`;
      const method = editingVideoId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(form),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Operation failed');
      }

      showSuccessToast(
        toast,
        editingVideoId
          ? 'Shoppable video updated successfully!'
          : 'Shoppable video added successfully!'
      );

      setIsFormOpen(false);
      setEditingVideoId(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      showErrorToast(toast, err, 'Error saving video');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete video "${title}"?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/videos/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Failed to delete');
      }

      showSuccessToast(toast, 'Video deleted successfully');
      if (onRefresh) onRefresh();
    } catch (err) {
      showErrorToast(toast, err, 'Error deleting video');
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch) return true;
    return (
      p.title?.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.slug?.toLowerCase().includes(productSearch.toLowerCase())
    );
  });

  const selectedProduct = products.find((p) => (p._id || p.id) === form.product);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Video className="w-6 h-6 text-[var(--theme-primary)]" />
            <span>Shoppable Videos & Reels Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Manage dynamic Instagram/Shorts style product demonstration videos shown on the homepage carousel.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-white font-bold text-sm rounded-xl shadow-sm hover:shadow transition-all cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Video</span>
        </button>
      </div>

      {/* Videos List / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {localVideos.length === 0 ? (
          <div className="p-12 text-center">
            <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">No Shoppable Videos Yet</h3>
            <p className="text-xs text-slate-400 mt-1">
              Click &quot;Add New Video&quot; above to add your first reel with an attached product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Preview</th>
                  <th className="py-3.5 px-4">Video Details</th>
                  <th className="py-3.5 px-4">Attached Product</th>
                  <th className="py-3.5 px-4 text-center">Order</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {localVideos.map((video) => {
                  const prod = video.product;
                  const prodImg = prod?.images?.[0] || '';

                  return (
                    <tr key={video._id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Video Preview */}
                      <td className="py-3 px-4 w-24">
                        <div className="relative w-16 h-24 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shrink-0 shadow-2xs">
                          {video.thumbnail ? (
                            <img
                              src={video.thumbnail}
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
                              <Play className="w-5 h-5 text-rose-500" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                            <Play className="w-4 h-4 text-white drop-shadow-md" />
                          </div>
                        </div>
                      </td>

                      {/* Video Title & Details */}
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <p className="font-extrabold text-slate-900 line-clamp-1">
                            {video.title}
                          </p>
                          <div className="flex items-center gap-2">
                            {video.badgeText && (
                              <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-rose-50 text-rose-600 border border-rose-200">
                                {video.badgeText}
                              </span>
                            )}
                            <a
                              href={video.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-blue-600 hover:underline flex items-center gap-0.5 truncate max-w-[200px]"
                            >
                              <span>Watch URL</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Attached Product */}
                      <td className="py-3 px-4">
                        {prod ? (
                          <div className="flex items-center gap-2.5">
                            {prodImg && (
                              <img
                                src={prodImg}
                                alt={prod.title}
                                className="w-10 h-10 rounded-lg object-contain bg-white border border-slate-100 shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 text-xs line-clamp-1">
                                {prod.title}
                              </p>
                              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                                ₹{Number(prod.basePrice || 0).toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-amber-600 font-medium text-xs flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>No product attached</span>
                          </span>
                        )}
                      </td>

                      {/* Display Order */}
                      <td className="py-3 px-4 text-center font-bold text-slate-700">
                        {video.displayOrder || 0}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            video.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {video.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(video)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Video"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(video._id, video.title)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Video"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Video Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Video className="w-5 h-5 text-[var(--theme-primary)]" />
                <span>{editingVideoId ? 'Edit Shoppable Video' : 'Add New Shoppable Video'}</span>
              </h2>
              <button
                type="button"
                onClick={handleCancel}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Video Title / Headline *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 7D Luxury Mats Water Spill & Mud Test Demo"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>

              {/* Video URL */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Video MP4 URL or CDN Link *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://res.cloudinary.com/.../demo.mp4"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[var(--theme-primary)] font-mono text-[12px]"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Enter direct MP4 video link or upload to Cloudinary/server.
                </p>
              </div>

              {/* Thumbnail / Poster Image */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Poster Thumbnail Image URL (Optional)
                </label>
                <ImageUploadField
                  value={form.thumbnail}
                  onChange={(val) => setForm({ ...form, thumbnail: val })}
                  folder="ecommerce/videos"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  If left empty, the attached product cover image will be used automatically.
                </p>
              </div>

              {/* Attached Product Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Attached Product * (Shown on the video pill)
                </label>

                {/* Selected Product Preview */}
                {selectedProduct && (
                  <div className="p-3 bg-[var(--theme-primary-light)] rounded-xl border border-[var(--theme-border)] flex items-center gap-3 mb-2">
                    {selectedProduct.images?.[0] && (
                      <img
                        src={selectedProduct.images[0]}
                        alt={selectedProduct.title}
                        className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {selectedProduct.title}
                      </p>
                      <p className="text-xs text-[var(--theme-primary)] font-bold mt-0.5">
                        ₹{Number(selectedProduct.basePrice || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  </div>
                )}

                {/* Product search box */}
                <input
                  type="text"
                  placeholder="Type to filter products catalog..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs mb-2 focus:outline-none focus:border-[var(--theme-primary)]"
                />

                {/* Scrollable Products List */}
                <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                  {filteredProducts.map((p) => {
                    const isSelected = (p._id || p.id) === form.product;
                    return (
                      <button
                        key={p._id || p.id}
                        type="button"
                        onClick={() => setForm({ ...form, product: p._id || p.id })}
                        className={`w-full text-left p-2.5 flex items-center gap-2.5 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[var(--theme-primary-light)] text-[var(--theme-primary)] font-bold' : 'hover:bg-slate-50'
                        }`}
                      >
                        {p.images?.[0] && (
                          <img
                            src={p.images[0]}
                            alt={p.title}
                            className="w-8 h-8 rounded-md object-contain bg-white border border-slate-100 shrink-0"
                          />
                        )}
                        <span className="text-xs font-bold text-slate-800 truncate flex-1">
                          {p.title}
                        </span>
                        <span className="text-xs text-slate-600 font-semibold shrink-0">
                          ₹{Number(p.basePrice || 0).toLocaleString('en-IN')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Badge text & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Badge Tag (e.g. Bestseller, Demo)
                  </label>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[var(--theme-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Display Order Sequence
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[var(--theme-primary)]"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-[var(--theme-primary)] focus:ring-[var(--theme-primary)] border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    Active & Visible on Storefront
                  </span>
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Video'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
