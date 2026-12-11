'use client';

import React, { useState, useEffect } from 'react';
import {
  Pencil,
  Trash2,
  Layers,
  Plus,
  X,
  Tag,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  CheckCircle2,
  FolderTree,
  CornerDownRight,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import ImageUploadField from '@/components/admin/ImageUploadField';
import CommonImage from '@/components/CommonImage';
import { PageLoader, useToast, showSuccessToast, showErrorToast, ButtonSpinner } from '@/components/common';
import { capitalizeWords } from '@/lib/stringHelper';

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    parentCategoryId: '',
    description: '',
    image: '',
    displayOrder: 0,
    isActive: true,
    subcategories: [],
  });
  const [subcatInput, setSubcatInput] = useState('');
  const [quickAddCatId, setQuickAddCatId] = useState(null);
  const [quickSubcatInput, setQuickSubcatInput] = useState('');

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/categories?admin=true`, {
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      setCategories(json.data || []);
    } catch (err) {
      showErrorToast(toast, err, 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleStartEdit = (category) => {
    setEditingCategoryId(category._id);
    setForm({
      name: category.name || '',
      parentCategoryId: '',
      description: category.description || '',
      image: category.image || '',
      displayOrder: category.displayOrder !== undefined ? category.displayOrder : 0,
      isActive: category.isActive !== undefined ? category.isActive : true,
      subcategories: Array.isArray(category.subcategories)
        ? category.subcategories.map((s) =>
            typeof s === 'string' ? { name: s, slug: '' } : { name: s.name, slug: s.slug }
          )
        : [],
    });
    setSubcatInput('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingCategoryId(null);
    setForm({
      name: '',
      parentCategoryId: '',
      description: '',
      image: '',
      displayOrder: 0,
      isActive: true,
      subcategories: [],
    });
    setSubcatInput('');
  };

  const handleAddSubcategory = (e) => {
    if (e) e.preventDefault();
    const trimmed = subcatInput.trim();
    if (!trimmed) return;

    // Avoid duplicates (case-insensitive)
    const exists = form.subcategories.some(
      (s) => (typeof s === 'string' ? s : s.name).toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setSubcatInput('');
      return;
    }

    const formattedSub = capitalizeWords(trimmed);
    const slug = formattedSub
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    setForm((prev) => ({
      ...prev,
      subcategories: [...prev.subcategories, { name: formattedSub, slug }],
    }));
    setSubcatInput('');
  };

  const handleRemoveSubcategory = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      subcategories: prev.subcategories.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleQuickAddSubcategory = async (categoryId) => {
    const trimmed = quickSubcatInput.trim();
    if (!trimmed) return;

    try {
      const res = await fetch(`${API_BASE_URL}/categories/${categoryId}/subcategories`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: trimmed }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to add subcategory');

      showSuccessToast(toast, `Subcategory "${trimmed}" added!`);
      setQuickAddCatId(null);
      setQuickSubcatInput('');
      await loadCategories();
    } catch (err) {
      showErrorToast(toast, err, 'Add subcategory failed');
    }
  };

  const handleQuickRemoveSubcategory = async (categoryId, sub) => {
    const subSlug = typeof sub === 'string' ? sub : sub.slug || sub.name;
    const subName = typeof sub === 'string' ? sub : sub.name;
    if (!window.confirm(`Are you sure you want to delete subcategory "${subName}"?`)) return;

    try {
      const res = await fetch(
        `${API_BASE_URL}/categories/${categoryId}/subcategories/${encodeURIComponent(subSlug)}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to delete subcategory');

      showSuccessToast(toast, `Subcategory "${subName}" deleted!`);
      await loadCategories();
    } catch (err) {
      showErrorToast(toast, err, 'Delete subcategory failed');
    }
  };

  const handleToggleActive = async (category) => {
    const nextStatus = !category.isActive;
    // Optimistic UI update
    setCategories((prev) =>
      prev.map((c) => (c._id === category._id ? { ...c, isActive: nextStatus } : c))
    );

    try {
      const res = await fetch(`${API_BASE_URL}/categories/${category._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isActive: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to update category status');

      showSuccessToast(
        toast,
        `"${category.name}" is now ${nextStatus ? 'Active & visible' : 'Disabled & hidden'}`
      );
    } catch (err) {
      showErrorToast(toast, err, 'Status update failed');
      loadCategories();
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const newCategories = [...categories];
    const [movedItem] = newCategories.splice(index, 1);
    newCategories.splice(targetIndex, 0, movedItem);

    // Reassign displayOrder sequentially: 1, 2, 3...
    const updatedOrders = newCategories.map((cat, idx) => ({
      id: cat._id,
      displayOrder: idx + 1,
    }));

    // Optimistic UI update
    setCategories(newCategories.map((cat, idx) => ({ ...cat, displayOrder: idx + 1 })));

    try {
      const res = await fetch(`${API_BASE_URL}/categories/reorder`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ orders: updatedOrders }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to reorder categories');
      showSuccessToast(toast, 'Category display order updated successfully!');
    } catch (err) {
      showErrorToast(toast, err, 'Reorder failed');
      loadCategories();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSubmitting(true);
    try {
      // Auto-commit any pending text in subcategory input
      let finalSubcategories = [...form.subcategories];
      const pendingSub = subcatInput.trim();
      if (pendingSub && !form.parentCategoryId) {
        const exists = finalSubcategories.some(
          (s) => (typeof s === 'string' ? s : s.name).toLowerCase() === pendingSub.toLowerCase()
        );
        if (!exists) {
          const slug = pendingSub
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
          finalSubcategories.push({ name: pendingSub, slug });
        }
      }

      const url = editingCategoryId
        ? `${API_BASE_URL}/categories/${editingCategoryId}`
        : `${API_BASE_URL}/categories`;
      const method = editingCategoryId ? 'PUT' : 'POST';

      const payload = {
        ...form,
        name: capitalizeWords(form.name),
        subcategories: finalSubcategories.map((s) => ({
          name: capitalizeWords(typeof s === 'string' ? s : s.name),
          slug: s.slug || (typeof s === 'string' ? s : s.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        })),
        displayOrder: Number(form.displayOrder) || 0,
        isActive: Boolean(form.isActive),
      };

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save category');

      showSuccessToast(
        toast,
        form.parentCategoryId
          ? `Subcategory added successfully under selected category!`
          : editingCategoryId
          ? 'Category updated successfully!'
          : 'New category created successfully!'
      );
      handleCancelEdit();
      await loadCategories();
    } catch (err) {
      showErrorToast(toast, err, 'Save Category Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      const res = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to delete category');

      showSuccessToast(toast, 'Category deleted successfully!');
      if (editingCategoryId === categoryId) handleCancelEdit();
      await loadCategories();
    } catch (err) {
      showErrorToast(toast, err, 'Delete Category Failed');
    }
  };

  if (loading) {
    return <PageLoader message="Loading categories..." />;
  }

  const selectedParentCat = categories.find((c) => c._id === form.parentCategoryId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 w-full">
      {/* Create / Edit Category Form */}
      <form
        onSubmit={handleSave}
        className="md:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5 h-fit"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {editingCategoryId
                ? 'Edit Category'
                : form.parentCategoryId
                ? `Add Subcategory under "${selectedParentCat?.name}"`
                : 'Add New Category'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {form.parentCategoryId
                ? 'Will appear inside the dropdown menu on storefront'
                : 'Main navigation category'}
            </p>
          </div>
          {editingCategoryId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Parent Category Selector (When Creating) */}
        {!editingCategoryId && (
          <div className="space-y-1.5 p-3 bg-blue-50/60 rounded-2xl border border-blue-100">
            <div className="flex items-center gap-1.5 text-blue-900 font-bold text-xs">
              <FolderTree className="w-4 h-4 text-blue-600" />
              <span>Category Placement</span>
            </div>
            <select
              value={form.parentCategoryId}
              onChange={(e) => setForm({ ...form, parentCategoryId: e.target.value })}
              className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-blue-500 text-slate-800"
            >
              <option value="">Top-Level Category (Main Header Bar)</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  Subcategory under: {c.name}
                </option>
              ))}
            </select>
            {form.parentCategoryId && (
              <p className="text-[11px] text-blue-700 font-medium">
                Tip: Enter the subcategory name below. It will show up inside &quot;{selectedParentCat?.name}&quot; dropdown menu!
              </p>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            {form.parentCategoryId ? 'Subcategory Name *' : 'Category Name *'}
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={
              form.parentCategoryId
                ? `e.g. Samsung, Apple, Casual Shoes`
                : 'e.g. Leather Footwear or Smart Electronics'
            }
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
          />
        </div>

        {!form.parentCategoryId && (
          <>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Description
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short tagline for category card"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              />
            </div>

            {/* Display Order & Active Status */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Display Order
                </label>
                <input
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                  placeholder="e.g. 1, 2, 3..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
                <p className="text-[10px] text-slate-400">Lowest numbers appear first</p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Store Visibility
                </label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`w-full h-[40px] px-3 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                    form.isActive
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {form.isActive ? (
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    {form.isActive ? 'Active (Live)' : 'Disabled'}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      form.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  />
                </button>
                <p className="text-[10px] text-slate-400">
                  {form.isActive ? 'Visible to customers' : 'Hidden from customers'}
                </p>
              </div>
            </div>

            <ImageUploadField
              label="Category Cover Image"
              sublabel="Upload thumbnail image for category cards (auto-compressed & cloud-optimized)"
              multiple={false}
              maxWidth={600}
              maxHeight={600}
              folder="ecommerce/categories"
              value={form.image}
              onChange={(img) => setForm({ ...form, image: img })}
            />

            {/* Subcategories Management */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Subcategories (Optional)
                </label>
                <span className="text-[11px] text-slate-400 font-medium">
                  {form.subcategories.length} added
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={subcatInput}
                  onChange={(e) => setSubcatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubcategory();
                    }
                  }}
                  placeholder="e.g. Smart Watches, T-Shirts, Running Shoes"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddSubcategory}
                  className="px-3.5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {form.subcategories.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {form.subcategories.map((sub, idx) => {
                    const subName = typeof sub === 'string' ? sub : sub.name;
                    return (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-700 text-xs px-2.5 py-1 rounded-lg font-semibold animate-in fade-in zoom-in-95 duration-150"
                      >
                        <span>{subName}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubcategory(idx)}
                          className="hover:text-red-500 p-0.5 rounded transition-colors cursor-pointer"
                          title="Remove subcategory"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 italic">
                  Tip: Press Enter or click &quot;Add&quot; to attach subcategories under this category.
                </p>
              )}
            </div>
          </>
        )}

        <div className="flex gap-2 pt-2">
          {editingCategoryId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <ButtonSpinner size="sm" text="Saving..." />
            ) : form.parentCategoryId ? (
              `+ Add Subcategory under ${selectedParentCat?.name}`
            ) : editingCategoryId ? (
              'Update Category'
            ) : (
              'Add Category'
            )}
          </button>
        </div>
      </form>

      {/* Existing Categories Table */}
      <div className="md:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Current Categories ({categories.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {categories.filter((c) => c.isActive !== false).length} active •{' '}
              {categories.filter((c) => c.isActive === false).length} disabled
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            Use ↑ / ↓ to arrange display order
          </span>
        </div>

        {categories.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No categories created yet. Use the form to add your first category.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categories.map((c, index) => (
              <div
                key={c._id}
                className={`py-3.5 transition-colors ${
                  c.isActive === false ? 'opacity-70 bg-slate-50/80 rounded-2xl px-2.5 my-1' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Order arrange buttons (Up / Down) */}
                    <div className="flex flex-col items-center gap-0.5 shrink-0 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveOrder(index, 'up')}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-white disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors cursor-pointer"
                        title="Move Up in Storefront"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-black text-slate-600 leading-none select-none">
                        #{c.displayOrder !== undefined ? c.displayOrder : index + 1}
                      </span>
                      <button
                        type="button"
                        disabled={index === categories.length - 1}
                        onClick={() => handleMoveOrder(index, 'down')}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-white disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors cursor-pointer"
                        title="Move Down in Storefront"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-11 h-11 rounded-xl bg-slate-100 overflow-hidden relative shrink-0">
                      <CommonImage
                        src={c.image || ''}
                        alt={c.name}
                        wrapperClassName="w-full h-full"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-800 text-xs truncate">{c.name}</span>
                        {Array.isArray(c.subcategories) && c.subcategories.length > 0 && (
                          <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full shrink-0">
                            {c.subcategories.length} sub
                          </span>
                        )}
                        {c.isActive === false && (
                          <span className="text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200 px-1.5 py-0.2 rounded-md shrink-0">
                            Hidden
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {c.description || `/${c.slug}`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Quick + Subcategory Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddCatId(quickAddCatId === c._id ? null : c._id);
                        setQuickSubcatInput('');
                      }}
                      className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      title={`Add subcategory under ${c.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Subcategory</span>
                    </button>

                    {/* Status Quick Toggle Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(c)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        c.isActive !== false
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                      }`}
                      title={
                        c.isActive !== false
                          ? 'Click to disable category (hide from store)'
                          : 'Click to enable category (show in store)'
                      }
                    >
                      {c.isActive !== false ? (
                        <>
                          <Eye className="w-3 h-3 text-emerald-600" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3 text-slate-400" />
                          <span>Disabled</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleStartEdit(c)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Subcategories Chip List */}
                {Array.isArray(c.subcategories) && c.subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 pl-[52px]">
                    {c.subcategories.map((sub, idx) => {
                      const subName = typeof sub === 'string' ? sub : sub.name;
                      return (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 pl-2.5 pr-1.5 py-0.5 rounded-lg font-medium border border-slate-200 transition-colors"
                        >
                          <span>{subName}</span>
                          <button
                            type="button"
                            onClick={() => handleQuickRemoveSubcategory(c._id, sub)}
                            className="text-slate-400 hover:text-red-500 p-0.5 rounded transition-colors cursor-pointer"
                            title={`Delete "${subName}"`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Inline Quick Add Subcategory Box */}
                {quickAddCatId === c._id && (
                  <div className="mt-2.5 pt-2.5 pl-[52px] border-t border-slate-100 flex items-center gap-2 animate-in fade-in duration-150">
                    <CornerDownRight className="w-4 h-4 text-blue-600 shrink-0" />
                    <input
                      type="text"
                      autoFocus
                      value={quickSubcatInput}
                      onChange={(e) => setQuickSubcatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleQuickAddSubcategory(c._id);
                        }
                      }}
                      placeholder={`Enter subcategory name under "${c.name}" (e.g. Samsung, Apple, Casual)...`}
                      className="flex-1 bg-blue-50/50 border border-blue-200 rounded-xl px-3 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-blue-500 text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleQuickAddSubcategory(c._id)}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddCatId(null);
                        setQuickSubcatInput('');
                      }}
                      className="px-2 py-1.5 text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
