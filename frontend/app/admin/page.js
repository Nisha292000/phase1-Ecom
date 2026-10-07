'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Layers,
  Palette,
  LogOut,
  ExternalLink,
  PlusCircle,
  Pencil,
  Trash2,
  Save,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
  Lock,
  Image as ImageIcon,
  Flame,
  Menu,
  X,
  RefreshCw,
} from 'lucide-react';
import AdminBannersTab from '../../components/admin/AdminBannersTab';
import AdminSpecialSectionsTab from '../../components/admin/AdminSpecialSectionsTab';
import { FormInput, FormTextarea, FormToggle } from '../../components/admin/AdminFormControls';
import ImageUploadField from '../../components/admin/ImageUploadField';
import CommonImage from '../../components/CommonImage';
import { API_BASE_URL } from '@/lib/api';

// Cartesian product generator helper for variants matrix
function generateVariantCombinations(attrs, existingVariants = [], defaultPrice = '', defaultOriginalPrice = '') {
  if (!attrs || !Array.isArray(attrs)) return [];

  const activeAttrs = attrs
    .filter((a) => a && a.name && a.name.trim() && a.options && a.options.trim())
    .map((a) => ({
      name: a.name.trim(),
      options: a.options.split(',').map((o) => o.trim()).filter(Boolean),
    }))
    .filter((a) => a.options.length > 0);

  if (activeAttrs.length === 0) return [];

  const combine = (index, currentObj) => {
    if (index === activeAttrs.length) {
      return [currentObj];
    }
    const attr = activeAttrs[index];
    const results = [];
    for (const opt of attr.options) {
      results.push(...combine(index + 1, { ...currentObj, [attr.name]: opt }));
    }
    return results;
  };

  const combinations = combine(0, {});

  return combinations.map((combo) => {
    // Preserve existing price, originalPrice, stock, or image if already edited
    const match = existingVariants.find((v) => {
      const vAttrs = v.attributes instanceof Map
        ? Object.fromEntries(v.attributes)
        : (v.attributes || {});
      const keysA = Object.keys(combo);
      const keysB = Object.keys(vAttrs);
      if (keysA.length !== keysB.length) return false;
      return keysA.every((k) => String(combo[k]) === String(vAttrs[k]));
    });

    if (match) {
      return {
        attributes: combo,
        price: match.price !== undefined && match.price !== '' ? match.price : defaultPrice,
        originalPrice: match.originalPrice !== undefined && match.originalPrice !== '' ? match.originalPrice : defaultOriginalPrice,
        stock: match.stock !== undefined ? match.stock : 25,
        image: match.image || '',
      };
    }

    return {
      attributes: combo,
      price: defaultPrice,
      originalPrice: defaultOriginalPrice,
      stock: 25,
      image: '',
    };
  });
}

export default function AdminDashboardPage() {
  const router = useRouter();

  // Authentication & Loading State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'products' | 'new-product' | 'categories' | 'banners' | 'sections' | 'branding' | 'security'
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ type: '', message: '' });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Edit Tracking States
  const [editingProductId, setEditingProductId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  // Store Data States
  const [settings, setSettings] = useState({
    storeName: '',
    storeLogo: '',
    storeFavicon: '',
    storeTagline: '',
    showTopBar: true,
    topBarLeft: '',
    topBarCenter: '',
    topBarRight: '',
    uspItems: [],
    showPdpBadges: true,
    pdpBadges: [
      { text: 'Doorstep Delivery Pan India', icon: 'truck' },
      { text: '100% Quality Checked', icon: 'shield' },
      { text: 'Easy Exchange Support', icon: 'returns' },
      { text: 'Direct Wholesale Rates', icon: 'sparkles' },
    ],
    whatsappNumber: '',
    whatsappDefaultMessage: '',
    helplinePhone: '',
    contactEmail: '',
    physicalAddress: '',
    footerAbout: '',
    socialLinks: { instagram: '', facebook: '', youtube: '', twitter: '' },
    privacyPolicyContent: '',
    termsAndConditionsContent: '',
  });

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [specialSections, setSpecialSections] = useState([]);

  // New / Edit Product Form State
  const [newProduct, setNewProduct] = useState({
    title: '',
    brand: '',
    category: '',
    basePrice: '',
    originalPrice: '',
    minOrderQuantity: 1,
    shortDescription: '',
    description: '',
    images: [],
  });
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);

  // Dynamic Attributes builder
  const [attributes, setAttributes] = useState([
    { name: 'Size', options: '7, 8, 9, 10' },
  ]);
  const [colorImages, setColorImages] = useState({});
  const [variantsList, setVariantsList] = useState(() =>
    generateVariantCombinations([{ name: 'Size', options: '7, 8, 9, 10' }])
  );

  // Detect if any attribute is Color / Colour for dedicated color-to-image mapping
  const colorAttr = attributes.find(
    (a) => a && a.name && (a.name.trim().toLowerCase() === 'color' || a.name.trim().toLowerCase() === 'colour')
  );
  const colorOptions = colorAttr && colorAttr.options
    ? colorAttr.options
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
    : [];

  // New / Edit Category Form State
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    image: '',
  });

  // Password Update State
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Check Authentication Guard on Mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const userStr = localStorage.getItem('adminUser');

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
    loadAllData(token);
  }, [router]);

  // Fetch All Store Data with Token
  const loadAllData = async (token) => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const [resSettings, resCategories, resProducts, resBanners, resSections] = await Promise.all([
        fetch(`${API_BASE_URL}/settings`).then((r) => r.json()).catch(() => ({ data: null })),
        fetch(`${API_BASE_URL}/categories`).then((r) => r.json()).catch(() => ({ data: [] })),
        fetch(`${API_BASE_URL}/products`).then((r) => r.json()).catch(() => ({ data: [] })),
        fetch(`${API_BASE_URL}/banners/admin`, { headers }).then((r) => {
          if (r.status === 401) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUser');
            router.replace('/admin/login');
            return { data: [] };
          }
          return r.json();
        }).catch(() => ({ data: [] })),
        fetch(`${API_BASE_URL}/special-sections/admin/all`, { headers }).then((r) => {
          if (r.status === 401) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUser');
            router.replace('/admin/login');
            return { data: [] };
          }
          return r.json();
        }).catch(() => ({ data: [] })),
      ]);

      if (resSettings.data) setSettings(resSettings.data);
      if (resCategories.data) {
        setCategories(resCategories.data);
        if (resCategories.data.length > 0 && !newProduct.category) {
          setNewProduct((prev) => ({ ...prev, category: resCategories.data[0]._id }));
        }
      }
      if (resProducts.data) setProducts(resProducts.data);
      if (resBanners?.data) setBanners(resBanners.data);
      if (resSections?.data) setSpecialSections(resSections.data);
    } catch (err) {
      setNotification({ type: 'error', message: 'Unable to load store data.' });
    } finally {
      setLoading(false);
    }
  };

  // Helper for authenticated requests
  const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // Change Tab Handler (closes mobile drawer on navigation)
  const changeTab = (tab, isNewProduct = false) => {
    if (isNewProduct) {
      setEditingProductId(null);
      setNewProduct({
        title: '',
        brand: '',
        category: categories[0]?._id || '',
        basePrice: '',
        originalPrice: '',
        shortDescription: '',
        description: '',
        images: [],
      });
      const defaultAttrs = [{ name: 'Size', options: '7, 8, 9, 10' }];
      setAttributes(defaultAttrs);
      setColorImages({});
      setVariantsList(generateVariantCombinations(defaultAttrs));
    } else {
      setEditingProductId(null);
    }
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  // Sync attributes change and automatically regenerate/preserve variant matrix
  const handleAttributesChange = (updatedAttrs) => {
    setAttributes(updatedAttrs);
    setVariantsList((prev) =>
      generateVariantCombinations(
        updatedAttrs,
        prev,
        newProduct.basePrice,
        newProduct.originalPrice
      )
    );
  };

  // Bulk Apply Base Price & MRP to all current variants
  const handleApplyBasePriceToAllVariants = () => {
    const bPrice = Number(newProduct.basePrice) || 0;
    const oPrice = Number(newProduct.originalPrice) || 0;
    if (oPrice > 0 && bPrice > oPrice) {
      setNotification({
        type: 'error',
        message: `Cannot apply: Selling Price (₹${bPrice}) cannot be greater than Original MRP (₹${oPrice})!`,
      });
      return;
    }

    setVariantsList((prev) =>
      prev.map((v) => ({
        ...v,
        price: newProduct.basePrice || v.price,
        originalPrice: newProduct.originalPrice || newProduct.basePrice || v.originalPrice,
      }))
    );
    setNotification({
      type: 'success',
      message: `Applied Base Price (₹${newProduct.basePrice || 0}) & MRP to all variants!`,
    });
    setTimeout(() => setNotification({ type: '', message: '' }), 2500);
  };

  // Re-sync Variant Combinations
  const handleResyncVariants = () => {
    const updated = generateVariantCombinations(
      attributes,
      variantsList,
      newProduct.basePrice,
      newProduct.originalPrice
    );
    setVariantsList(updated);
    setNotification({
      type: 'success',
      message: `Synchronized ${updated.length} variant combinations!`,
    });
    setTimeout(() => setNotification({ type: '', message: '' }), 2500);
  };

  // Logout Handler
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.replace('/admin/login');
  };

  // Save Store Branding & Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Store branding & details saved successfully!' });
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to save settings' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  // Start Edit Product
  const handleStartEditProduct = (p) => {
    setEditingProductId(p._id);
    setNewProduct({
      title: p.title || '',
      brand: p.brand || '',
      category: p.category?._id || p.category || (categories[0]?._id || ''),
      basePrice: p.basePrice || '',
      originalPrice: p.originalPrice || '',
      minOrderQuantity: p.minOrderQuantity || 1,
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      images: Array.isArray(p.images) ? p.images : (typeof p.images === 'string' && p.images ? [p.images] : []),
    });

    let loadedAttrs = [{ name: 'Size', options: '7, 8, 9, 10' }];
    if (p.attributes && p.attributes.length > 0) {
      loadedAttrs = p.attributes.map((a) => ({
        name: a.name,
        options: a.options ? a.options.join(', ') : '',
      }));
      setAttributes(loadedAttrs);
    } else {
      setAttributes(loadedAttrs);
    }

    // Hydrate colorImages (normalized to arrays)
    const rawColorObj = p.colorImages instanceof Map
      ? Object.fromEntries(p.colorImages)
      : (p.colorImages && typeof p.colorImages === 'object' ? p.colorImages : {});
    const normColorImgs = {};
    Object.entries(rawColorObj).forEach(([cName, val]) => {
      if (Array.isArray(val)) {
        normColorImgs[cName] = val;
      } else if (typeof val === 'string' && val.trim()) {
        normColorImgs[cName] = [val.trim()];
      }
    });
    setColorImages(normColorImgs);

    // Hydrate variantsList
    if (p.variants && p.variants.length > 0) {
      setVariantsList(
        p.variants.map((v) => ({
          attributes: v.attributes instanceof Map ? Object.fromEntries(v.attributes) : (v.attributes || {}),
          price: v.price !== undefined ? v.price : (p.basePrice || ''),
          originalPrice: v.originalPrice !== undefined ? v.originalPrice : (p.originalPrice || ''),
          stock: v.stock !== undefined ? v.stock : 25,
          image: v.image || '',
        }))
      );
    } else if (p.attributes && p.attributes.length > 0) {
      setVariantsList(
        generateVariantCombinations(
          loadedAttrs,
          [],
          p.basePrice || '',
          p.originalPrice || ''
        )
      );
    } else {
      setVariantsList([]);
    }

    setActiveTab('new-product');
  };

  // Cancel Edit Product
  const handleCancelEditProduct = () => {
    setEditingProductId(null);
    setNewProduct({
      title: '',
      brand: '',
      category: categories[0]?._id || '',
      basePrice: '',
      originalPrice: '',
      minOrderQuantity: 1,
      shortDescription: '',
      description: '',
      images: [],
    });
    const defaultAttrs = [{ name: 'Size', options: '7, 8, 9, 10' }];
    setAttributes(defaultAttrs);
    setColorImages({});
    setVariantsList(generateVariantCombinations(defaultAttrs));
    setActiveTab('products');
  };

  // Create or Update Product Handler
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const bPrice = Number(newProduct.basePrice) || 0;
    const oPrice = Number(newProduct.originalPrice) || 0;
    if (oPrice > 0 && bPrice > oPrice) {
      setNotification({
        type: 'error',
        message: `Selling Price (₹${bPrice}) cannot be greater than Original MRP (₹${oPrice})!`,
      });
      return;
    }

    setIsSubmittingProduct(true);
    try {
      const formattedAttrs = attributes
        .filter((a) => a && a.name && a.name.trim())
        .map((a) => ({
          name: a.name.trim(),
          options: a.options
            ? a.options
                .split(',')
                .map((o) => o.trim())
                .filter(Boolean)
            : [],
        }))
        .filter((a) => a.options.length > 0);

      // Clean colorImages object (arrays of non-empty strings)
      const cleanColorImages = {};
      Object.entries(colorImages || {}).forEach(([cName, cImgs]) => {
        let arr = [];
        if (Array.isArray(cImgs)) {
          arr = cImgs.filter((img) => typeof img === 'string' && img.trim());
        } else if (typeof cImgs === 'string' && cImgs.trim()) {
          arr = [cImgs.trim()];
        }
        if (arr.length > 0) {
          cleanColorImages[cName.trim()] = arr;
        }
      });

      // Prepare final variants list
      let finalVariants = [];
      if (variantsList.length > 0) {
        finalVariants = variantsList.map((v) => {
          const vAttrs = v.attributes instanceof Map ? Object.fromEntries(v.attributes) : (v.attributes || {});
          
          // Check if color is present in attributes
          const colorKey = Object.keys(vAttrs).find(
            (k) => k.toLowerCase() === 'color' || k.toLowerCase() === 'colour'
          );
          const colorVal = colorKey ? vAttrs[colorKey] : null;
          const assignedImage = (colorVal && cleanColorImages[colorVal]?.[0]) || v.image || '';

          return {
            attributes: vAttrs,
            price: Number(v.price) || Number(newProduct.basePrice) || 0,
            originalPrice: Number(v.originalPrice) || Number(newProduct.originalPrice) || Number(newProduct.basePrice) || 0,
            stock: Number(v.stock) >= 0 ? Number(v.stock) : 25,
            image: assignedImage,
          };
        });
      } else if (formattedAttrs.length > 0) {
        // Fallback: auto-generate if variantsList was empty
        const generated = generateVariantCombinations(attributes, [], newProduct.basePrice, newProduct.originalPrice);
        finalVariants = generated.map((v) => {
          const vAttrs = v.attributes;
          const colorKey = Object.keys(vAttrs).find(
            (k) => k.toLowerCase() === 'color' || k.toLowerCase() === 'colour'
          );
          const colorVal = colorKey ? vAttrs[colorKey] : null;
          return {
            attributes: vAttrs,
            price: Number(v.price) || Number(newProduct.basePrice) || 0,
            originalPrice: Number(v.originalPrice) || Number(newProduct.originalPrice) || Number(newProduct.basePrice) || 0,
            stock: Number(v.stock) >= 0 ? Number(v.stock) : 25,
            image: (colorVal && cleanColorImages[colorVal]?.[0]) || '',
          };
        });
      }

      // Check variant prices vs variant MRP
      const invalidVariant = finalVariants.find(
        (v) => Number(v.originalPrice) > 0 && Number(v.price) > Number(v.originalPrice)
      );
      if (invalidVariant) {
        const attrSummary = Object.entries(invalidVariant.attributes || {})
          .map(([k, val]) => `${k}: ${val}`)
          .join(', ') || 'one of the variants';
        setNotification({
          type: 'error',
          message: `Variant price (₹${invalidVariant.price}) cannot be greater than MRP (₹${invalidVariant.originalPrice}) for ${attrSummary}!`,
        });
        setIsSubmittingProduct(false);
        return;
      }

      // Collect productImagesList for default gallery
      let productImagesList = Array.isArray(newProduct.images) && newProduct.images.length > 0
        ? [...newProduct.images]
        : (typeof newProduct.images === 'string' && newProduct.images.trim())
        ? [newProduct.images.trim()]
        : [];

      // If no default images provided, fallback to the first color's photos or placeholder
      if (productImagesList.length === 0) {
        const firstColorImages = Object.values(cleanColorImages)[0];
        if (firstColorImages && firstColorImages.length > 0) {
          productImagesList = [...firstColorImages];
        } else {
          productImagesList = ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop'];
        }
      }

      const payload = {
        title: newProduct.title,
        brand: newProduct.brand,
        category: newProduct.category,
        basePrice: Number(newProduct.basePrice),
        originalPrice: Number(newProduct.originalPrice) || Number(newProduct.basePrice),
        minOrderQuantity: Math.max(1, Number(newProduct.minOrderQuantity) || 1),
        shortDescription: newProduct.shortDescription,
        description: newProduct.description,
        images: productImagesList,
        attributes: formattedAttrs,
        variants: finalVariants,
        colorImages: cleanColorImages,
      };

      const url = editingProductId
        ? `${API_BASE_URL}/products/${editingProductId}`
        : `${API_BASE_URL}/products`;
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setNotification({
          type: 'success',
          message: editingProductId ? 'Product changes saved successfully!' : 'Product successfully added to store!',
        });
        handleCancelEditProduct();
        const token = localStorage.getItem('adminToken');
        loadAllData(token);
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      } else {
        setNotification({ type: 'error', message: data.message || 'Operation failed' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // Delete Product Handler
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Product deleted from store' });
        setProducts(products.filter((p) => p._id !== id));
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  // Start Edit Category
  const handleStartEditCategory = (c) => {
    setEditingCategoryId(c._id);
    setNewCategory({
      name: c.name || '',
      description: c.description || '',
      image: c.image || '',
    });
  };

  // Cancel Edit Category
  const handleCancelEditCategory = () => {
    setEditingCategoryId(null);
    setNewCategory({ name: '', description: '', image: '' });
  };

  // Create or Update Category Handler
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      const url = editingCategoryId
        ? `${API_BASE_URL}/categories/${editingCategoryId}`
        : `${API_BASE_URL}/categories`;
      const method = editingCategoryId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(newCategory),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({
          type: 'success',
          message: editingCategoryId ? 'Category updated successfully!' : 'New category added!',
        });
        handleCancelEditCategory();
        const token = localStorage.getItem('adminToken');
        loadAllData(token);
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      } else {
        setNotification({ type: 'error', message: data.message || 'Category operation failed' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  // Delete Category Handler
  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Category removed' });
        setCategories(categories.filter((c) => c._id !== id));
        setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  // USP Trust Badges Helpers (Max 5 items)
  const handleAddUspItem = () => {
    if ((settings.uspItems || []).length >= 5) {
      setNotification({ type: 'error', message: 'A maximum of 5 USP trust badges are allowed.' });
      setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      return;
    }
    const newItem = { title: 'New Trust Badge', subtitle: 'Short description', icon: 'offer' };
    setSettings({ ...settings, uspItems: [...(settings.uspItems || []), newItem] });
  };

  const handleUpdateUspItem = (index, field, value) => {
    const updated = [...(settings.uspItems || [])];
    updated[index] = { ...updated[index], [field]: value };
    setSettings({ ...settings, uspItems: updated });
  };

  const handleRemoveUspItem = (index) => {
    const updated = (settings.uspItems || []).filter((_, idx) => idx !== index);
    setSettings({ ...settings, uspItems: updated });
  };

  // PDP Guarantees & Trust Badges Handlers (Max 4 items)
  const handleAddPdpBadge = () => {
    const currentList = settings.pdpBadges || [];
    if (currentList.length >= 4) {
      setNotification({ type: 'error', message: 'Maximum 4 PDP badges are allowed.' });
      setTimeout(() => setNotification({ type: '', message: '' }), 3000);
      return;
    }
    const newBadge = { text: 'New Trust Guarantee', icon: 'shield' };
    setSettings({ ...settings, pdpBadges: [...currentList, newBadge] });
  };

  const handleUpdatePdpBadge = (index, field, value) => {
    const updated = [...(settings.pdpBadges || [])];
    updated[index] = { ...updated[index], [field]: value };
    setSettings({ ...settings, pdpBadges: updated });
  };

  const handleRemovePdpBadge = (index) => {
    const updated = (settings.pdpBadges || []).filter((_, idx) => idx !== index);
    setSettings({ ...settings, pdpBadges: updated });
  };

  // Update Password Handler
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setNotification({ type: 'error', message: 'New password and confirm password do not match' });
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/admin/auth/update-password`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Password updated successfully! Please re-login.' });
        setTimeout(() => handleLogout(), 2000);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to update password' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    }
  };

  // Block rendering until authentication is confirmed
  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-sm font-semibold text-slate-500 animate-pulse">
          Verifying secure admin session...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row w-full relative">
      {/* ========================================================
          MOBILE TOP NAVBAR WITH HAMBURGER TOGGLE (md:hidden)
          ======================================================== */}
      <header className="md:hidden sticky top-0 z-40 bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between text-white shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black shadow-xs">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <h2 className="font-extrabold text-sm text-white truncate max-w-[200px]">
              {settings.storeName || 'Store Admin'}
            </h2>
            <span className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wider block">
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
          - Desktop (md:): Fixed sticky to top of screen (h-screen), never scrolls off or leaves blank space!
          - Mobile (< md): Slide-out drawer toggleable via hamburger menu button.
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
                  {settings.storeName || 'Store Admin'}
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

          {/* Sidebar Nav Links */}
          <nav className="p-4 space-y-1.5 text-xs font-semibold flex-1">
            <button
              onClick={() => changeTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => changeTab('products')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'products'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 shrink-0" />
                <span>Products Catalog</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {products.length}
              </span>
            </button>

            <button
              onClick={() => changeTab('new-product', true)}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'new-product' && !editingProductId
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>Add New Product</span>
            </button>

            <button
              onClick={() => changeTab('categories')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'categories'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 shrink-0" />
                <span>Categories</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {categories.length}
              </span>
            </button>

            <button
              onClick={() => changeTab('banners')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'banners'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <ImageIcon className="w-4 h-4 shrink-0" />
                <span>Banners Manager</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {banners.length}
              </span>
            </button>

            <button
              onClick={() => changeTab('sections')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'sections'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Flame className="w-4 h-4 shrink-0 text-rose-400" />
                <span>Special Sections</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {specialSections.length}
              </span>
            </button>

            <button
              onClick={() => changeTab('branding')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'branding'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>Store Customization</span>
            </button>

            <button
              onClick={() => changeTab('security')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all ${
                activeTab === 'security'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Security & Password</span>
            </button>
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
          MAIN CONTENT AREA (Full Width - No Empty Right Gap)
          ======================================================== */}
      <main className="flex-1 p-6 sm:p-10 w-full space-y-8 overflow-y-auto">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight capitalize">
              {activeTab === 'overview' && 'Store Management Overview'}
              {activeTab === 'products' && 'Product Catalog'}
              {activeTab === 'new-product' && (editingProductId ? `Edit Product: ${newProduct.title}` : 'Add New Product with Variants')}
              {activeTab === 'categories' && 'Category Management'}
              {activeTab === 'banners' && 'Creative Banners Manager'}
              {activeTab === 'sections' && 'Curated Special Sections Manager'}
              {activeTab === 'branding' && 'Store Branding & Customization Settings'}
              {activeTab === 'security' && 'Admin Account Security'}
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

        {/* Global Notification Banner */}
        {notification.message && (
          <div
            className={`p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-semibold transition-all ${
              notification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* ========================================================
            TAB 1: OVERVIEW DASHBOARD
            ======================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Total Live Products
                </span>
                <div className="text-3xl font-black text-slate-900">{products.length}</div>
                <p className="text-xs text-slate-500">Footwear, clothing, perfumes & car gear</p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Active Categories
                </span>
                <div className="text-3xl font-black text-blue-600">{categories.length}</div>
                <p className="text-xs text-slate-500">Categorized catalog collections</p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  WhatsApp Orders Receiving
                </span>
                <div className="text-xl font-black text-emerald-600 truncate">
                  +{settings.whatsappNumber || '919876543210'}
                </div>
                <p className="text-xs text-slate-500">Pre-filled product & variant messages</p>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-900 text-base">Quick Store Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  onClick={() => {
                    setEditingProductId(null);
                    setNewProduct({
                      title: '',
                      brand: '',
                      category: categories[0]?._id || '',
                      basePrice: '',
                      originalPrice: '',
                      shortDescription: '',
                      description: '',
                      images: '',
                    });
                    setActiveTab('new-product');
                  }}
                  className="p-4 rounded-2xl bg-blue-50 border border-blue-100 hover:bg-blue-100/70 text-left transition-all group"
                >
                  <PlusCircle className="w-5 h-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                  <div className="font-bold text-sm text-slate-900">Add New Product</div>
                  <p className="text-xs text-slate-500 mt-1">Publish footwear, apparel or perfumes with custom sizes</p>
                </button>

                <button
                  onClick={() => setActiveTab('branding')}
                  className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 hover:bg-emerald-100/70 text-left transition-all group"
                >
                  <Palette className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                  <div className="font-bold text-sm text-slate-900">Edit Store Branding</div>
                  <p className="text-xs text-slate-500 mt-1">Change store name, logo, WhatsApp number & address</p>
                </button>

                <Link
                  href="/"
                  target="_blank"
                  className="p-4 rounded-2xl bg-purple-50 border border-purple-100 hover:bg-purple-100/70 text-left transition-all group"
                >
                  <ExternalLink className="w-5 h-5 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
                  <div className="font-bold text-sm text-slate-900">Preview Live Store</div>
                  <p className="text-xs text-slate-500 mt-1">Open client customer storefront in a new tab</p>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: PRODUCTS CATALOG (WITH EDIT & DELETE)
            ======================================================== */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-6 w-full">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">All Products ({products.length})</h2>
                <p className="text-xs text-slate-500">Live products with customer variant selectors.</p>
              </div>
              <button
                onClick={() => changeTab('new-product', true)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-all inline-flex items-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Item Details</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Configured Options</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div>{p.title}</div>
                        <div className="text-[11px] font-normal text-slate-400">{p.brand}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{p.category?.name || 'Unassigned'}</td>
                      <td className="py-3.5 px-4 font-black text-slate-900">
                        <div>₹{p.basePrice}</div>
                        {p.minOrderQuantity > 1 && (
                          <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded inline-block mt-0.5 border border-blue-200">
                            Min: {p.minOrderQuantity} pcs
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 items-center">
                          {p.attributes?.map((attr, idx) => (
                            <span
                              key={idx}
                              className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 text-[11px]"
                            >
                              {attr.name}: {attr.options.join(', ')}
                            </span>
                          ))}
                          {p.variants?.length > 0 && (
                            <span className="bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200 text-[10px]">
                              {p.variants.length} Variants
                            </span>
                          )}
                          {p.colorImages && Object.keys(p.colorImages).length > 0 && (
                            <span className="bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded border border-purple-200 text-[10px]">
                              🎨 {Object.keys(p.colorImages).length} Color Photos
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleStartEditProduct(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold text-[11px] transition-all"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <Link
                          href={`/product/${p.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold text-[11px] transition-all"
                        >
                          <span>View</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                        <button
                          onClick={() => handleDeleteProduct(p._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-[11px] transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: ADD / EDIT PRODUCT FORM
            ======================================================== */}
        {activeTab === 'new-product' && (
          <form onSubmit={handleSaveProduct} className="bg-white rounded-3xl border border-slate-200 p-8 space-y-8 w-full">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {editingProductId ? `Edit Product: ${newProduct.title}` : 'Create New Catalog Product'}
                </h2>
                <p className="text-xs text-slate-500">
                  {editingProductId ? 'Update specifications, pricing, and variants.' : 'Create Footwear, Apparel, Perfumes, or Car Accessories with flexible attributes.'}
                </p>
              </div>
              {editingProductId && (
                <button
                  type="button"
                  onClick={handleCancelEditProduct}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Product Name / Title *
                </label>
                <input
                  type="text"
                  required
                  value={newProduct.title}
                  onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                  placeholder="e.g. Leather Oxford Shoes or Pure Sandalwood Oil"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Brand / Manufacturer
                </label>
                <input
                  type="text"
                  value={newProduct.brand}
                  onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                  placeholder="e.g. AeroStep or UrbanWear"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Category *
                </label>
                <select
                  required
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Direct Selling Price (₹) *
                  </label>
                  {Number(newProduct.originalPrice) > 0 && Number(newProduct.basePrice) > Number(newProduct.originalPrice) && (
                    <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md animate-pulse">
                      Must be ≤ MRP
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  required
                  value={newProduct.basePrice}
                  onChange={(e) => setNewProduct({ ...newProduct, basePrice: e.target.value })}
                  placeholder="999"
                  className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:bg-white text-slate-900 ${
                    Number(newProduct.originalPrice) > 0 && Number(newProduct.basePrice) > Number(newProduct.originalPrice)
                      ? 'border-red-400 focus:ring-red-500 bg-red-50/40 text-red-700'
                      : 'border-slate-200 focus:ring-blue-500'
                  }`}
                />
                {Number(newProduct.originalPrice) > 0 && Number(newProduct.basePrice) > Number(newProduct.originalPrice) && (
                  <p className="text-[11px] font-medium text-red-600">
                    Selling Price (₹{newProduct.basePrice}) cannot be greater than Original MRP (₹{newProduct.originalPrice})
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Original MRP (₹)
                </label>
                <input
                  type="number"
                  value={newProduct.originalPrice}
                  onChange={(e) => setNewProduct({ ...newProduct, originalPrice: e.target.value })}
                  placeholder="1999"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              {/* Minimum Order Quantity (MOQ) */}
              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Minimum Order Quantity (MOQ) *
                  </label>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                    Order Requirement
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  required
                  value={newProduct.minOrderQuantity || 1}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      minOrderQuantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                    })
                  }
                  placeholder="1"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
                <p className="text-[11px] text-slate-500">
                  Minimum number of units customer must order (e.g. 1 for single retail, 5 or 10 for wholesale). Customer cannot place an order below this quantity.
                </p>
              </div>

              {/* Dynamic Attributes Builder */}
              <div className="space-y-3 md:col-span-2 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Product Attributes (Size / Color / Volume / Grams)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Add any attribute name and comma-separated options. Variant combinations update automatically below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttributes([...attributes, { name: '', options: '' }])}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
                  >
                    + Add Attribute
                  </button>
                </div>

                {attributes.map((attr, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Attribute (e.g. Size, Color, Volume)"
                      value={attr.name}
                      onChange={(e) => {
                        const updated = [...attributes];
                        updated[idx].name = e.target.value;
                        handleAttributesChange(updated);
                      }}
                      className="w-1/3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-semibold focus:ring-2 focus:ring-blue-500 text-slate-900"
                    />
                    <input
                      type="text"
                      placeholder="Options comma-separated (e.g. 7, 8, 9, 10 or Red, Blue, Black or 50ml, 100ml)"
                      value={attr.options}
                      onChange={(e) => {
                        const updated = [...attributes];
                        updated[idx].options = e.target.value;
                        handleAttributesChange(updated);
                      }}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 text-slate-900"
                    />
                    {attributes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const updated = attributes.filter((_, i) => i !== idx);
                          handleAttributesChange(updated);
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Color-Specific Images Section */}
              {colorOptions.length > 0 && (
                <div className="space-y-4 md:col-span-2 pt-4 border-t border-slate-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                        <span>🎨 Color-Specific Images ({colorOptions.length} Colors Detected)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Upload or paste a dedicated photo for each color. On the store page, clicking this color will automatically switch the hero image.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {colorOptions.map((color) => {
                      const colorImgs = Array.isArray(colorImages[color])
                        ? colorImages[color]
                        : typeof colorImages[color] === 'string' && colorImages[color]
                        ? [colorImages[color]]
                        : [];
                      const hasImgs = colorImgs.length > 0;
                      return (
                        <div
                          key={color}
                          className={`p-4 rounded-2xl border transition-all ${
                            hasImgs
                              ? 'bg-blue-50/20 border-blue-200 ring-1 ring-blue-100'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/80">
                            <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-xs inline-block shrink-0"
                                style={{ backgroundColor: color.toLowerCase() }}
                              />
                              <span className="truncate">Color: {color}</span>
                            </span>
                            {hasImgs && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                ✓ {colorImgs.length} {colorImgs.length === 1 ? 'Photo' : 'Photos'} Linked
                              </span>
                            )}
                          </div>

                          <ImageUploadField
                            label={`Photos for ${color}`}
                            sublabel={`Upload angles (front, side, sole) or paste URLs for ${color}`}
                            multiple={true}
                            folder="ecommerce/products"
                            value={colorImgs}
                            onChange={(imgs) => {
                              setColorImages((prev) => ({
                                ...prev,
                                [color]: imgs,
                              }));
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Variant Pricing & Inventory Matrix */}
              {variantsList.length > 0 && (
                <div className="space-y-4 md:col-span-2 pt-4 border-t border-slate-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                        <span>📊 Variant Pricing & Inventory Matrix ({variantsList.length} Combinations)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Customize individual prices, MRPs, and stock per variant combination. (Leave empty to use Base Price ₹{newProduct.basePrice || '0'}).
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleApplyBasePriceToAllVariants}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all border border-blue-200 shadow-xs inline-flex items-center gap-1.5"
                      >
                        <span>⚡ Apply Base Price (₹{newProduct.basePrice || 0}) to All</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResyncVariants}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all border border-slate-200 inline-flex items-center gap-1.5"
                        title="Recompute all variant combinations from current attributes"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Re-sync</span>
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Variant Combination</th>
                          <th className="py-3 px-4">Selling Price (₹)</th>
                          <th className="py-3 px-4">Original MRP (₹)</th>
                          <th className="py-3 px-4">Stock Units</th>
                          <th className="py-3 px-4 text-right">Preview Image</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {variantsList.map((v, vIdx) => {
                          const vAttrs = v.attributes instanceof Map ? Object.fromEntries(v.attributes) : (v.attributes || {});
                          const colorKey = Object.keys(vAttrs).find(
                            (k) => k.toLowerCase() === 'color' || k.toLowerCase() === 'colour'
                          );
                          const colorVal = colorKey ? vAttrs[colorKey] : null;
                          const colorImgs = colorVal ? colorImages[colorVal] : null;
                          const previewImg = (colorVal && (Array.isArray(colorImgs) ? colorImgs[0] : colorImgs)) || v.image;

                          return (
                            <tr key={vIdx} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4 font-bold text-slate-800">
                                <div className="flex flex-wrap gap-1.5">
                                  {Object.entries(vAttrs).map(([k, val]) => (
                                    <span
                                      key={k}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold text-xs"
                                    >
                                      <span className="text-slate-400 font-normal">{k}:</span>
                                      <span>{val}</span>
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="relative w-32">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">₹</span>
                                  {(() => {
                                    const effPrice = Number(v.price) || Number(newProduct.basePrice) || 0;
                                    const effOrig = Number(v.originalPrice) || Number(newProduct.originalPrice) || Number(newProduct.basePrice) || 0;
                                    const isInvalid = effOrig > 0 && effPrice > effOrig;
                                    return (
                                      <input
                                        type="number"
                                        value={v.price !== undefined ? v.price : ''}
                                        onChange={(e) => {
                                          const updated = [...variantsList];
                                          updated[vIdx].price = e.target.value;
                                          setVariantsList(updated);
                                        }}
                                        placeholder={newProduct.basePrice || '999'}
                                        title={isInvalid ? `Selling Price (₹${effPrice}) cannot be greater than MRP (₹${effOrig})` : ''}
                                        className={`w-full bg-slate-50 border rounded-xl pl-7 pr-3 py-1.5 text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 ${
                                          isInvalid
                                            ? 'border-red-400 focus:ring-red-500 bg-red-50/40 text-red-700'
                                            : 'border-slate-200 focus:ring-blue-500'
                                        }`}
                                      />
                                    );
                                  })()}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="relative w-32">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">₹</span>
                                  <input
                                    type="number"
                                    value={v.originalPrice !== undefined ? v.originalPrice : ''}
                                    onChange={(e) => {
                                      const updated = [...variantsList];
                                      updated[vIdx].originalPrice = e.target.value;
                                      setVariantsList(updated);
                                    }}
                                    placeholder={newProduct.originalPrice || newProduct.basePrice || '1499'}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-7 pr-3 py-1.5 text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                                  />
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={v.stock !== undefined ? v.stock : 25}
                                  onChange={(e) => {
                                    const updated = [...variantsList];
                                    updated[vIdx].stock = e.target.value;
                                    setVariantsList(updated);
                                  }}
                                  placeholder="25"
                                  className="w-24 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                                />
                              </td>
                              <td className="py-3 px-4 text-right">
                                {previewImg ? (
                                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 ml-auto shadow-xs">
                                    <CommonImage
                                      src={previewImg}
                                      alt="Variant Preview"
                                      wrapperClassName="w-full h-full"
                                      objectFit="cover"
                                    />
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-400 italic">Default</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Product Images Gallery (Device Upload + Auto-Compress + URL) */}
              <div className="md:col-span-2">
                <ImageUploadField
                  label="Product Images (Gallery)"
                  sublabel="Upload photos from your device (auto-compressed & cloud-optimized) or paste web URLs. The first image serves as the main cover."
                  multiple={true}
                  folder="ecommerce/products"
                  value={newProduct.images}
                  onChange={(imgs) => setNewProduct({ ...newProduct, images: imgs })}
                />
              </div>

              {/* Short & Long Description */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Short Description
                </label>
                <input
                  type="text"
                  value={newProduct.shortDescription}
                  onChange={(e) => setNewProduct({ ...newProduct, shortDescription: e.target.value })}
                  placeholder="One-line summary for product cards"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Full Description & Specifications
                </label>
                <textarea
                  rows={4}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Enter full material details, wash care, warranties, etc."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelEditProduct}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  isSubmittingProduct ||
                  (Number(newProduct.originalPrice) > 0 &&
                    Number(newProduct.basePrice) > Number(newProduct.originalPrice))
                }
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-md active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmittingProduct && (
                  <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                <span>
                  {isSubmittingProduct
                    ? 'Saving...'
                    : editingProductId
                    ? 'Save Product Changes'
                    : 'Publish Product'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* ========================================================
            TAB 4: CATEGORIES MANAGEMENT (WITH EDIT & DELETE)
            ======================================================== */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 w-full">
            {/* Create / Edit Category Form */}
            <form onSubmit={handleSaveCategory} className="md:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 space-y-5 h-fit">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  {editingCategoryId ? 'Edit Category' : 'Add New Category'}
                </h3>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={handleCancelEditCategory}
                    className="text-xs text-slate-500 hover:text-slate-800 underline"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="e.g. Leather Accessories or Herbal Tea"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Description
                </label>
                <input
                  type="text"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  placeholder="Short tagline for category card"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <ImageUploadField
                label="Category Cover Image"
                sublabel="Upload thumbnail image for category cards (auto-compressed & cloud-optimized)"
                multiple={false}
                maxWidth={600}
                maxHeight={600}
                folder="ecommerce/categories"
                value={newCategory.image}
                onChange={(img) => setNewCategory({ ...newCategory, image: img })}
              />

              <div className="flex gap-2">
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={handleCancelEditCategory}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
                >
                  {editingCategoryId ? 'Update Category' : 'Add Category'}
                </button>
              </div>
            </form>

            {/* Existing Categories Table */}
            <div className="md:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Current Categories ({categories.length})</h3>

              <div className="divide-y divide-slate-100">
                {categories.map((c) => (
                  <div key={c._id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-bold text-slate-800 text-xs">{c.name}</div>
                      <div className="text-[11px] text-slate-400">{c.description || 'No description'}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleStartEditCategory(c)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Category"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(c._id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB: BANNERS MANAGER (Top, Middle 50-50, Bottom 60-40)
            ======================================================== */}
        {activeTab === 'banners' && (
          <AdminBannersTab
            banners={banners}
            onRefresh={() => loadAllData(localStorage.getItem('adminToken'))}
            getAuthHeaders={getAuthHeaders}
            setNotification={setNotification}
          />
        )}

        {/* ========================================================
            TAB: SPECIAL SECTIONS (Sequence, Limit & Scheduling)
            ======================================================== */}
        {activeTab === 'sections' && (
          <AdminSpecialSectionsTab
            specialSections={specialSections}
            products={products}
            onRefresh={() => loadAllData(localStorage.getItem('adminToken'))}
            getAuthHeaders={getAuthHeaders}
            setNotification={setNotification}
          />
        )}

        {/* ========================================================
            TAB 5: STORE BRANDING & CUSTOMIZATION
            ======================================================== */}
        {activeTab === 'branding' && (
          <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-200 p-8 space-y-8 w-full">
            <div>
              <h2 className="text-base font-bold text-slate-900">Store Branding, Hero Banner & Contact Settings</h2>
              <p className="text-xs text-slate-500">
                Customize your store name, logo, banner headlines, WhatsApp order receiving number, and address.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Store Name */}
              <FormInput
                label="Business / Store Name"
                required
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
              />

              {/* Store Tagline */}
              <FormInput
                label="Store Tagline"
                placeholder="e.g. Shop Smart • Live Better"
                value={settings.storeTagline}
                onChange={(e) => setSettings({ ...settings, storeTagline: e.target.value })}
              />

              {/* Store Logo */}
              <ImageUploadField
                label="Store Logo"
                sublabel="Upload store logo image (auto-compressed & cloud-optimized)"
                multiple={false}
                maxWidth={600}
                maxHeight={600}
                folder="ecommerce/settings"
                value={settings.storeLogo}
                onChange={(img) => setSettings({ ...settings, storeLogo: img })}
              />

              {/* Store Favicon / Browser Tab Icon */}
              <ImageUploadField
                label="Browser Favicon / Tab Icon"
                sublabel="Square tab icon (auto-compressed & cloud-optimized)"
                multiple={false}
                maxWidth={256}
                maxHeight={256}
                folder="ecommerce/settings"
                value={settings.storeFavicon}
                onChange={(img) => setSettings({ ...settings, storeFavicon: img })}
              />

              {/* Top Announcement Bar Manager */}
              <div className="space-y-4 md:col-span-2 pt-4 border-t border-slate-100 bg-slate-50/50 p-4 rounded-2xl border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Top Announcement Bar
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Control visibility and announcement texts shown at the very top of your storefront.
                    </p>
                  </div>
                  <FormToggle
                    label="Show Top Bar"
                    checked={settings.showTopBar !== false}
                    onChange={(e) => setSettings({ ...settings, showTopBar: e.target.checked })}
                  />
                </div>

                {settings.showTopBar !== false && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Left Text (e.g. Free Shipping)
                      </label>
                      <input
                        type="text"
                        value={settings.topBarLeft || ''}
                        onChange={(e) => setSettings({ ...settings, topBarLeft: e.target.value })}
                        placeholder="Free Shipping on Orders Above ₹499"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Center Text (e.g. Easy Returns)
                      </label>
                      <input
                        type="text"
                        value={settings.topBarCenter || ''}
                        onChange={(e) => setSettings({ ...settings, topBarCenter: e.target.value })}
                        placeholder="Easy Returns | 7 Days Return Policy"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Right Text (e.g. Secure Payments)
                      </label>
                      <input
                        type="text"
                        value={settings.topBarRight || ''}
                        onChange={(e) => setSettings({ ...settings, topBarRight: e.target.value })}
                        placeholder="100% Secure Payments"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* USP Trust Badges Bar Manager (Max 5 items) */}
              <div className="space-y-4 md:col-span-2 pt-4 border-t border-slate-100 bg-slate-50/50 p-4 rounded-2xl border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      USP Trust Badges Strip (Max 5 Badges)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Shown directly below hero slider. Admin can configure up to 5 trust items.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddUspItem}
                    disabled={(settings.uspItems || []).length >= 5}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Badge ({(settings.uspItems || []).length}/5)</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(settings.uspItems || []).length === 0 ? (
                    <div className="p-4 bg-white rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                      No USP badges added yet. Click 'Add Badge' to create up to 5 badges.
                    </div>
                  ) : (
                    (settings.uspItems || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3"
                      >
                        <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>

                        <div className="w-full sm:w-1/3">
                          <input
                            type="text"
                            placeholder="Title (e.g. Free Shipping)"
                            value={item.title || ''}
                            onChange={(e) => handleUpdateUspItem(idx, 'title', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div className="w-full sm:w-1/3">
                          <input
                            type="text"
                            placeholder="Subtitle (e.g. Above ₹499)"
                            value={item.subtitle || ''}
                            onChange={(e) => handleUpdateUspItem(idx, 'subtitle', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div className="w-full sm:w-1/4">
                          <select
                            value={item.icon || 'offer'}
                            onChange={(e) => handleUpdateUspItem(idx, 'icon', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="truck">🚚 Truck (Shipping)</option>
                            <option value="returns">🔄 Returns (Return Policy)</option>
                            <option value="shield">🛡️ Shield (Payments/Safety)</option>
                            <option value="support">🎧 Support (24/7 Helpline)</option>
                            <option value="offer">🏷️ Tag (Best Deals)</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveUspItem(idx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                          title="Remove badge"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Product Page (PDP) Trust Badges & Guarantees Manager (Max 4 items) */}
              <div className="space-y-4 md:col-span-2 pt-4 border-t border-slate-100 bg-slate-50/50 p-4 rounded-2xl border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Product Page (PDP) Trust Badges & Guarantees (Max 4 Badges)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Control visibility and customize the guarantees shown under WhatsApp & Call buttons on product pages.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <FormToggle
                      label="Show on PDP"
                      checked={settings.showPdpBadges !== false}
                      onChange={(e) => setSettings({ ...settings, showPdpBadges: e.target.checked })}
                    />
                    {settings.showPdpBadges !== false && (
                      <button
                        type="button"
                        onClick={handleAddPdpBadge}
                        disabled={(settings.pdpBadges || []).length >= 4}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Badge ({(settings.pdpBadges || []).length}/4)</span>
                      </button>
                    )}
                  </div>
                </div>

                {settings.showPdpBadges !== false && (
                  <div className="space-y-2.5">
                    {(settings.pdpBadges || []).length === 0 ? (
                      <div className="p-4 bg-white rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                        No PDP trust badges added. Click 'Add Badge' to create up to 4 badges.
                      </div>
                    ) : (
                      (settings.pdpBadges || []).map((badge, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3"
                        >
                          <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>

                          <div className="w-full sm:flex-1">
                            <input
                              type="text"
                              placeholder="Badge Text (e.g. Doorstep Delivery Pan India)"
                              value={badge.text || ''}
                              onChange={(e) => handleUpdatePdpBadge(idx, 'text', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                            />
                          </div>

                          <div className="w-full sm:w-56">
                            <select
                              value={badge.icon || 'truck'}
                              onChange={(e) => handleUpdatePdpBadge(idx, 'icon', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="truck">🚚 Fast Delivery (Truck)</option>
                              <option value="shield">🛡️ Quality Checked (Shield)</option>
                              <option value="returns">🔄 Easy Exchange / Returns</option>
                              <option value="sparkles">✨ Wholesale Rates / Offer</option>
                              <option value="support">🎧 24/7 Helpline Support</option>
                              <option value="clock">⏱️ 24h Fast Dispatch</option>
                            </select>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemovePdpBadge(idx)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                            title="Remove badge"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* WhatsApp Order Receiving Number */}
              <div className="space-y-1.5 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  WhatsApp Order Receiving Number (e.g. 919876543210) *
                </label>
                <input
                  type="text"
                  required
                  value={settings.whatsappNumber || ''}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>

              {/* Direct Helpline */}
              <div className="space-y-1.5 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Customer Helpline Phone *
                </label>
                <input
                  type="text"
                  required
                  value={settings.helplinePhone || ''}
                  onChange={(e) => setSettings({ ...settings, helplinePhone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              {/* Support Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Customer Support Email
                </label>
                <input
                  type="email"
                  value={settings.contactEmail || ''}
                  onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              {/* Physical Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Store / Warehouse Physical Address
                </label>
                <input
                  type="text"
                  value={settings.physicalAddress || ''}
                  onChange={(e) => setSettings({ ...settings, physicalAddress: e.target.value })}
                  placeholder="Plot 45, Industrial Wholesale Hub, New Delhi, India 110001"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              {/* Footer About Bio */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Footer 'About Store' Summary
                </label>
                <textarea
                  rows={2}
                  value={settings.footerAbout || ''}
                  onChange={(e) => setSettings({ ...settings, footerAbout: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              {/* Custom Privacy Policy Content */}
              <div className="space-y-1.5 md:col-span-2 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Custom Privacy Policy Content
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Leave blank to use standard default policy
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={settings.privacyPolicyContent || ''}
                  onChange={(e) => setSettings({ ...settings, privacyPolicyContent: e.target.value })}
                  placeholder="Enter custom privacy policy text or specific customer data handling rules..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 font-mono"
                />
              </div>

              {/* Custom Terms & Conditions Content */}
              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Custom Terms & Conditions Content
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Leave blank to use standard default terms
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={settings.termsAndConditionsContent || ''}
                  onChange={(e) => setSettings({ ...settings, termsAndConditionsContent: e.target.value })}
                  placeholder="Enter custom order confirmation terms, exchange policies, and shipping rules..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save All Settings</span>
              </button>
            </div>
          </form>
        )}

        {/* ========================================================
            TAB 6: SECURITY & PASSWORD CHANGE
            ======================================================== */}
        {activeTab === 'security' && (
          <form onSubmit={handleUpdatePassword} className="bg-white rounded-3xl border border-slate-200 p-8 space-y-6 max-w-xl">
            <div>
              <h2 className="text-base font-bold text-slate-900">Change Admin Password</h2>
              <p className="text-xs text-slate-500">
                Update your login credentials securely with 12-round bcrypt encryption.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  New Strong Password * (Min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all"
              >
                Update Password
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
