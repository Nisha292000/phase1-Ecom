'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  PlusCircle,
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  Save,
  X,
  RefreshCw,
  Sparkles,
  Sliders,
  Layers,
  ListPlus,
  Plus,
  CheckCircle2,
  AlertCircle,
  Info,
  Copy,
  Check,
  ArrowUp,
  ArrowDown,
  Star,
  Palette,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import CommonImage from '@/components/CommonImage';
import ImageUploadField from '@/components/admin/ImageUploadField';
import { PageLoader, useToast, showSuccessToast, showErrorToast, ButtonSpinner } from '@/components/common';
import { getProductCoverImage } from '@/lib/productColorHelper';

// Extract 3-letter uppercase abbreviation from any product title (industry-independent)
function getProductPrefixCode(title = '') {
  const STOP_WORDS = new Set([
    'THE', 'AND', 'FOR', 'WITH', 'OF', 'IN', 'TO', 'A', 'AN', 'ON', 'BY', 'OR', 'AT', 'FROM',
  ]);
  const rawTokens = String(title || '')
    .trim()
    .split(/[\s\-_\/,&+.|()[\]{}:;'"]+/)
    .filter(Boolean);
  const alphaWords = rawTokens
    .map((t) => t.replace(/[^a-zA-Z]/g, '').toUpperCase())
    .filter(Boolean);
  const meaningfulWords = alphaWords.filter((w) => !STOP_WORDS.has(w));
  const words = meaningfulWords.length >= 2 ? meaningfulWords : alphaWords;

  if (words.length >= 3) return `${words[0][0]}${words[1][0]}${words[2][0]}`;
  if (words.length === 2) return `${words[0][0]}${words[1][0]}${words[1][1] || words[0][1] || 'X'}`;
  if (words.length === 1) return words[0].slice(0, 3).padEnd(3, 'X');
  return 'PRD';
}

// Cartesian product generator helper for variants matrix (preserves existing SKUs)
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

  return combinations.map((comb) => {
    const existing = existingVariants.find((ev) => {
      if (!ev.attributes) return false;
      const evAttrs = ev.attributes instanceof Map ? Object.fromEntries(ev.attributes) : ev.attributes;
      return Object.keys(comb).every((k) => String(evAttrs[k]) === String(comb[k]));
    });

    return {
      sku: existing?.sku || '',
      price: existing?.price !== undefined ? existing.price : defaultPrice || '',
      originalPrice:
        existing?.originalPrice !== undefined
          ? existing.originalPrice
          : defaultOriginalPrice || defaultPrice || '',
      stock: existing?.stock !== undefined ? existing.stock : 100,
      attributes: comb,
      image: existing?.image || '',
    };
  });
}

export default function AdminProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Form View State: null = table view, 'new' = add form, id = edit form
  const [formMode, setFormMode] = useState(null);
  const [editingProductId, setEditingProductId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Product Form Fields (Universal & Dynamic)
  const [productForm, setProductForm] = useState({
    title: '',
    brand: '',
    category: '',
    subcategory: '',
    basePrice: '',
    originalPrice: '',
    pricingMode: 'flat', // 'flat' | 'percent'
    discountPercent: '',
    sku: '',
    stock: '',
    minOrderQuantity: 1,
    shortDescription: '',
    description: '',
    images: [],
  });

  // Custom Structured Specifications (Key-Value pairs)
  const [specifications, setSpecifications] = useState([]);

  // Custom Attributes (Dynamic, un-assumed: Size, Color, Material, Capacity, Duration, etc.)
  const [attributes, setAttributes] = useState([]);

  // Variant Matrix (Generated only on demand)
  const [variantsList, setVariantsList] = useState([]);
  const [colorImages, setColorImages] = useState({});
  const [defaultColor, setDefaultColor] = useState('');
  const [colorPriority, setColorPriority] = useState([]);

  // SKU Generation & Clipboard State
  const [generatingMainSku, setGeneratingMainSku] = useState(false);
  const [generatingMatrix, setGeneratingMatrix] = useState(false);
  const [regeneratingVariantIdx, setRegeneratingVariantIdx] = useState(null);
  const [copiedSkuKey, setCopiedSkuKey] = useState(null);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // Call backend to generate N globally unique SKUs verified against MongoDB
  const requestUniqueSkusFromServer = async (title, count = 1, extraExcludeSkus = []) => {
    const currentSkus = [
      productForm.sku,
      ...variantsList.map((v) => v.sku),
      ...extraExcludeSkus,
    ].filter(Boolean);

    const res = await fetch(`${API_BASE_URL}/products/generate-sku`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: title || 'Product',
        count,
        excludeSkus: currentSkus,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to generate SKU');
    return json.skus || [];
  };

  // Copy SKU to clipboard with fallback for HTTP LAN origins
  const handleCopySku = async (skuText, copyKey = 'main') => {
    if (!skuText) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(skuText);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = skuText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedSkuKey(copyKey);
      showSuccessToast(toast, `Copied SKU: ${skuText}`);
      setTimeout(() => {
        setCopiedSkuKey((prev) => (prev === copyKey ? null : prev));
      }, 2000);
    } catch (err) {
      showErrorToast(toast, err, 'Failed to copy SKU');
    }
  };

  // Manual Regenerate Main Product SKU
  const handleRegenerateMainSku = async () => {
    setGeneratingMainSku(true);
    try {
      const skus = await requestUniqueSkusFromServer(productForm.title, 1);
      if (skus[0]) {
        setProductForm((prev) => ({ ...prev, sku: skus[0] }));
        showSuccessToast(toast, `Generated new unique SKU: ${skus[0]}`);
      }
    } catch (err) {
      showErrorToast(toast, err, 'Failed to regenerate SKU');
    } finally {
      setGeneratingMainSku(false);
    }
  };

  // Manual Regenerate Single Variant SKU
  const handleRegenerateVariantSku = async (vIdx) => {
    setRegeneratingVariantIdx(vIdx);
    try {
      const skus = await requestUniqueSkusFromServer(productForm.title, 1);
      if (skus[0]) {
        setVariantsList((prev) => {
          const next = [...prev];
          if (next[vIdx]) {
            next[vIdx] = { ...next[vIdx], sku: skus[0] };
          }
          return next;
        });
        showSuccessToast(toast, `Updated variant SKU: ${skus[0]}`);
      }
    } catch (err) {
      showErrorToast(toast, err, 'Failed to regenerate variant SKU');
    } finally {
      setRegeneratingVariantIdx(null);
    }
  };

  // Auto-generate SKU ONLY when adding a NEW product (never change SKU when editing product name!)
  useEffect(() => {
    if (formMode !== 'new') return;
    const trimmedTitle = productForm.title.trim();
    if (trimmedTitle.length < 2) return;

    const desiredPrefix = getProductPrefixCode(trimmedTitle);
    const currentPrefix = productForm.sku ? productForm.sku.split('-')[0] : '';

    if (productForm.sku && currentPrefix === desiredPrefix) return;

    const timer = setTimeout(async () => {
      try {
        setGeneratingMainSku(true);
        const skus = await requestUniqueSkusFromServer(trimmedTitle, 1);
        if (skus[0]) {
          setProductForm((prev) => ({ ...prev, sku: skus[0] }));
        }
      } catch (err) {
        console.warn('Auto SKU generation skipped:', err.message);
      } finally {
        setGeneratingMainSku(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [productForm.title, formMode]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resProducts, resCategories] = await Promise.all([
        fetch(`${API_BASE_URL}/products?limit=1000&admin=true`).then((r) => r.json()).catch(() => ({ data: [] })),
        fetch(`${API_BASE_URL}/categories`).then((r) => r.json()).catch(() => ({ data: [] })),
      ]);

      const prods = resProducts?.data || [];
      const cats = resCategories?.data || [];
      setProducts(prods);
      setCategories(cats);

      if (cats.length > 0 && !productForm.category) {
        setProductForm((prev) => ({ ...prev, category: cats[0]._id }));
      }
    } catch (err) {
      showErrorToast(toast, err, 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Open Add Product Form (clean defaults, no hardcoded industry attributes)
  const handleOpenAddForm = () => {
    setEditingProductId(null);
    setFormMode('new');
    setProductForm({
      title: '',
      brand: '',
      category: categories[0]?._id || '',
      subcategory: '',
      basePrice: '',
      originalPrice: '',
      pricingMode: 'flat',
      discountPercent: '',
      sku: '',
      stock: '100',
      minOrderQuantity: 1,
      shortDescription: '',
      description: '',
      images: [],
    });
    setSpecifications([]);
    setAttributes([]);
    setVariantsList([]);
    setColorImages({});
    setDefaultColor('');
    setColorPriority([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Edit Product Form
  const handleOpenEditForm = (p) => {
    setEditingProductId(p._id);
    setFormMode('edit');

    const bPrice = p.basePrice !== undefined ? p.basePrice : '';
    const oPrice = p.originalPrice !== undefined ? p.originalPrice : '';
    const calcDiscPercent =
      oPrice && bPrice && Number(oPrice) > Number(bPrice)
        ? Math.round(((Number(oPrice) - Number(bPrice)) / Number(oPrice)) * 100)
        : '';
    const initialMode = p.pricingMode || (calcDiscPercent ? 'percent' : 'flat');

    setProductForm({
      title: p.title || '',
      brand: p.brand || '',
      category: p.category?._id || p.category || (categories[0]?._id || ''),
      subcategory: p.subcategory || '',
      basePrice: bPrice,
      originalPrice: oPrice,
      pricingMode: initialMode,
      discountPercent: calcDiscPercent,
      sku: p.sku || '',
      stock: p.stock !== undefined ? p.stock : '',
      minOrderQuantity: p.minOrderQuantity || 1,
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      images: Array.isArray(p.images) ? p.images : typeof p.images === 'string' && p.images ? [p.images] : [],
    });

    // Load structured specifications
    if (Array.isArray(p.specifications) && p.specifications.length > 0) {
      setSpecifications(
        p.specifications.map((s) => ({
          key: s.key || '',
          value: s.value || '',
        }))
      );
    } else {
      setSpecifications([]);
    }

    // Load attributes without assuming any default Size/Color
    if (Array.isArray(p.attributes) && p.attributes.length > 0) {
      setAttributes(
        p.attributes.map((a) => ({
          name: a.name || '',
          options: Array.isArray(a.options) ? a.options.join(', ') : a.options || '',
        }))
      );
    } else {
      setAttributes([]);
    }

    // Load variants matrix
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      setVariantsList(
        p.variants.map((v) => ({
          sku: v.sku || '',
          price: v.price !== undefined ? v.price : (p.basePrice || ''),
          originalPrice: v.originalPrice !== undefined ? v.originalPrice : (p.originalPrice || ''),
          stock: v.stock !== undefined ? v.stock : 100,
          attributes: v.attributes instanceof Map ? Object.fromEntries(v.attributes) : v.attributes || {},
          image: v.image || '',
        }))
      );
    } else {
      setVariantsList([]);
    }

    // Normalize colorImages
    const rawColorObj =
      p.colorImages instanceof Map
        ? Object.fromEntries(p.colorImages)
        : p.colorImages && typeof p.colorImages === 'object'
        ? p.colorImages
        : {};
    const normColorImgs = {};
    Object.entries(rawColorObj).forEach(([cName, val]) => {
      if (Array.isArray(val)) {
        normColorImgs[cName] = val;
      } else if (typeof val === 'string' && val.trim()) {
        normColorImgs[cName] = [val];
      }
    });
    setColorImages(normColorImgs);
    setDefaultColor(p.defaultColor || '');
    setColorPriority(Array.isArray(p.colorPriority) ? p.colorPriority : []);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseForm = () => {
    setFormMode(null);
    setEditingProductId(null);
  };

  // --- Specifications Helpers ---
  const handleAddSpecification = () => {
    setSpecifications((prev) => [...prev, { key: '', value: '' }]);
  };

  const handleUpdateSpecification = (idx, field, value) => {
    setSpecifications((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const handleRemoveSpecification = (idx) => {
    setSpecifications((prev) => prev.filter((_, i) => i !== idx));
  };

  // --- Attributes Helpers ---
  const handleAddAttribute = () => {
    setAttributes((prev) => [...prev, { name: '', options: '' }]);
  };

  const handleUpdateAttribute = (idx, field, value) => {
    setAttributes((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const handleRemoveAttribute = (idx) => {
    setAttributes((prev) => prev.filter((_, i) => i !== idx));
  };

  // --- Color Priority & Photos Helpers ---
  const colorAttr = attributes.find(
    (a) => a && a.name && (a.name.trim().toLowerCase() === 'color' || a.name.trim().toLowerCase() === 'colour')
  );
  const detectedColors = React.useMemo(() => {
    return colorAttr && colorAttr.options
      ? colorAttr.options.split(',').map((o) => o.trim()).filter(Boolean)
      : [];
  }, [colorAttr]);

  const orderedColors = React.useMemo(() => {
    if (detectedColors.length === 0) return [];
    const validInPriority = colorPriority.filter((c) => detectedColors.includes(c));
    const remaining = detectedColors.filter((c) => !validInPriority.includes(c));
    return [...validInPriority, ...remaining];
  }, [detectedColors, colorPriority]);

  const handleSetColorAsCover = (colorName) => {
    const updated = [colorName, ...orderedColors.filter((c) => c !== colorName)];
    setColorPriority(updated);
    setDefaultColor(colorName);
    showSuccessToast(toast, `"${colorName}" is now set as Cover Color & Priority #1!`);
  };

  const handleMoveColorPriority = (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= orderedColors.length) return;
    const updated = [...orderedColors];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setColorPriority(updated);
    setDefaultColor(updated[0] || '');
  };

  // --- Variant Matrix Helpers ---
  const handleGenerateVariants = async () => {
    const validAttrs = attributes.filter(
      (a) => a && a.name && a.name.trim() && a.options && a.options.trim()
    );

    if (validAttrs.length === 0) {
      showErrorToast(
        toast,
        new Error('Please add at least one custom attribute with options (e.g. Size: S, M, L or Material: Leather, Canvas) before generating the variant matrix.')
      );
      return;
    }

    setGeneratingMatrix(true);
    try {
      const combinations = generateVariantCombinations(
        validAttrs,
        variantsList,
        productForm.basePrice,
        productForm.originalPrice
      );

      // Find which variant rows need a fresh unique SKU
      const missingIndices = [];
      const existingSkus = [];
      combinations.forEach((v, idx) => {
        if (!v.sku || !String(v.sku).trim()) {
          missingIndices.push(idx);
        } else {
          existingSkus.push(String(v.sku).trim().toUpperCase());
        }
      });

      if (missingIndices.length > 0) {
        const newSkus = await requestUniqueSkusFromServer(
          productForm.title,
          missingIndices.length,
          existingSkus
        );
        missingIndices.forEach((varIdx, i) => {
          if (newSkus[i]) {
            combinations[varIdx].sku = newSkus[i];
          }
        });
      }

      setVariantsList(combinations);
      showSuccessToast(toast, `Generated ${combinations.length} variant combinations with unique SKUs!`);
    } catch (err) {
      showErrorToast(toast, err, 'Failed to generate variant matrix');
    } finally {
      setGeneratingMatrix(false);
    }
  };

  const handleClearVariants = () => {
    if (window.confirm('Clear all variant combinations? This product will become a non-variant product using top-level SKU & Stock.')) {
      setVariantsList([]);
      showSuccessToast(toast, 'Variant matrix cleared.');
    }
  };

  const handleRemoveVariantRow = (idx) => {
    setVariantsList((prev) => prev.filter((_, i) => i !== idx));
  };

  // Bulk Apply Base Price & MRP to all current variants
  const handleApplyBasePriceToAllVariants = () => {
    const bPrice = Number(productForm.basePrice) || 0;
    const oPrice = Number(productForm.originalPrice) || 0;
    if (oPrice > 0 && bPrice > oPrice) {
      showErrorToast(
        toast,
        new Error(`Selling Price (₹${bPrice}) cannot be greater than Original MRP (₹${oPrice})!`)
      );
      return;
    }

    setVariantsList((prev) =>
      prev.map((v) => ({
        ...v,
        price: productForm.basePrice || v.price,
        originalPrice: productForm.originalPrice || productForm.basePrice || v.originalPrice,
      }))
    );
    showSuccessToast(toast, `Applied Base Price (₹${bPrice}) & MRP to all variants!`);
  };

  // Bulk Apply Percentage Discount to All Variants based on their MRP
  const handleApplyDiscountPercentToAllVariants = () => {
    const pct = Number(productForm.discountPercent) || 0;
    if (pct <= 0 || pct >= 100) {
      showErrorToast(
        toast,
        new Error('Please set a valid discount percentage (1-99%) in Pricing section first.')
      );
      return;
    }

    setVariantsList((prev) =>
      prev.map((v) => {
        const rowMrp = Number(v.originalPrice) || Number(productForm.originalPrice) || 0;
        const rowSelling = rowMrp > 0 ? Math.round(rowMrp - (rowMrp * pct) / 100) : v.price;
        return {
          ...v,
          price: rowSelling,
          originalPrice: rowMrp || v.originalPrice,
        };
      })
    );
    showSuccessToast(toast, `Applied ${pct}% discount across all variants!`);
  };

  // --- Pricing Mode & Dynamic Calculation Handlers ---
  const handleSwitchPricingMode = (mode) => {
    if (mode === productForm.pricingMode) return;
    const mrp = Number(productForm.originalPrice) || 0;
    const selling = Number(productForm.basePrice) || 0;

    if (mode === 'percent') {
      const calcPercent =
        mrp > 0 && selling > 0 && mrp > selling
          ? Math.round(((mrp - selling) / mrp) * 100)
          : productForm.discountPercent || 10;

      const autoSelling =
        mrp > 0
          ? Math.round(mrp - (mrp * Number(calcPercent)) / 100)
          : selling;

      setProductForm((prev) => ({
        ...prev,
        pricingMode: 'percent',
        discountPercent: calcPercent,
        basePrice: autoSelling > 0 ? autoSelling : prev.basePrice,
      }));
    } else {
      setProductForm((prev) => ({
        ...prev,
        pricingMode: 'flat',
      }));
    }
  };

  const handleMrpChange = (val) => {
    const numMrp = val === '' ? '' : Number(val);

    if (productForm.pricingMode === 'percent' && productForm.discountPercent !== '') {
      const pct = Math.max(0, Math.min(99, Number(productForm.discountPercent) || 0));
      const autoSelling =
        numMrp !== '' && numMrp > 0 ? Math.round(numMrp - (numMrp * pct) / 100) : '';

      setProductForm((prev) => ({
        ...prev,
        originalPrice: val,
        basePrice: autoSelling !== '' ? autoSelling : prev.basePrice,
      }));
    } else {
      const selling = Number(productForm.basePrice) || 0;
      const calcPct =
        numMrp > 0 && selling > 0 && numMrp > selling
          ? Math.round(((numMrp - selling) / numMrp) * 100)
          : '';

      setProductForm((prev) => ({
        ...prev,
        originalPrice: val,
        discountPercent: calcPct,
      }));
    }
  };

  const handleDiscountPercentChange = (val) => {
    const cleanVal = val === '' ? '' : Math.max(0, Math.min(99, Number(val)));
    const mrp = Number(productForm.originalPrice) || 0;

    let autoSelling = productForm.basePrice;
    if (mrp > 0 && cleanVal !== '') {
      autoSelling = Math.round(mrp - (mrp * Number(cleanVal)) / 100);
    }

    setProductForm((prev) => ({
      ...prev,
      discountPercent: cleanVal,
      basePrice: autoSelling !== '' ? autoSelling : prev.basePrice,
    }));
  };

  const handleSellingPriceChange = (val) => {
    const mrp = Number(productForm.originalPrice) || 0;
    const numSelling = val === '' ? '' : Number(val);
    const calcPct =
      mrp > 0 && numSelling !== '' && mrp > numSelling
        ? Math.round(((mrp - numSelling) / mrp) * 100)
        : '';

    setProductForm((prev) => ({
      ...prev,
      basePrice: val,
      discountPercent: calcPct,
    }));
  };

  // Submit Product (Create or Update)
  const handleSubmitProduct = async (e) => {
    e.preventDefault();

    if (
      Number(productForm.originalPrice) > 0 &&
      Number(productForm.basePrice) > Number(productForm.originalPrice)
    ) {
      showErrorToast(
        toast,
        new Error('Direct Selling Price cannot be greater than Original MRP!')
      );
      return;
    }

    setSubmitting(true);
    try {
      const formattedAttrs = attributes
        .filter((a) => a && a.name && a.name.trim() && a.options && a.options.trim())
        .map((a) => ({
          name: a.name.trim(),
          options: a.options.split(',').map((o) => o.trim()).filter(Boolean),
        }));

      const finalVariants = variantsList.map((v) => ({
        sku: v.sku || '',
        price: Number(v.price) || Number(productForm.basePrice),
        originalPrice:
          Number(v.originalPrice) || Number(productForm.originalPrice) || Number(productForm.basePrice),
        stock: Math.max(0, Number(v.stock) || 0),
        attributes: v.attributes,
        image: v.image || '',
      }));

      const cleanSpecs = specifications
        .filter((s) => s && (s.key?.trim() || s.value?.trim()))
        .map((s) => ({
          key: s.key.trim(),
          value: s.value.trim(),
        }));

      let productImagesList = Array.isArray(productForm.images) ? [...productForm.images] : [];
      if (productImagesList.length === 0) {
        productImagesList = [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop',
        ];
      }

      const finalPriority = orderedColors.length > 0 ? orderedColors : colorPriority;
      const finalDefaultColor = finalPriority[0] || defaultColor || '';

      const payload = {
        title: productForm.title,
        brand: productForm.brand,
        category: productForm.category,
        subcategory: productForm.subcategory || '',
        basePrice: Number(productForm.basePrice),
        originalPrice: Number(productForm.originalPrice) || Number(productForm.basePrice),
        pricingMode: productForm.pricingMode || 'flat',
        sku: productForm.sku ? String(productForm.sku).trim() : '',
        stock: productForm.stock !== '' ? Math.max(0, Number(productForm.stock) || 0) : 0,
        minOrderQuantity: Math.max(1, Number(productForm.minOrderQuantity) || 1),
        shortDescription: productForm.shortDescription,
        description: productForm.description,
        specifications: cleanSpecs,
        images: productImagesList,
        attributes: formattedAttrs,
        variants: finalVariants,
        colorImages,
        defaultColor: finalDefaultColor,
        colorPriority: finalPriority,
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

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Operation failed');

      showSuccessToast(
        toast,
        editingProductId ? 'Product updated successfully!' : 'New product published successfully!'
      );
      handleCloseForm();
      await loadData();
    } catch (err) {
      showErrorToast(toast, err, 'Save Product Failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Soft Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? (It will be soft-deleted safely)')) return;

    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to delete product');

      showSuccessToast(toast, 'Product deleted successfully!');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      showErrorToast(toast, err, 'Delete Product Failed');
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !searchQuery.trim() ||
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      !selectedCategory ||
      p.category?._id === selectedCategory ||
      p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  if (loading) {
    return <PageLoader message="Loading products catalog..." />;
  }

  // Render Universal Add / Edit Product Form
  if (formMode) {
    const hasVariants = variantsList.length > 0;

    return (
      <form onSubmit={handleSubmitProduct} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-8 w-full shadow-xs">
        {/* Form Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {editingProductId ? `Edit Product: ${productForm.title}` : 'Add New Universal Product'}
            </h3>
            <p className="text-xs text-slate-500">
              Universal dynamic catalog manager for all industries (Fashion, Car Accessories, Electronics, Courses, etc.).
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseForm}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Basic Product Information */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
            <Package className="w-4 h-4 text-blue-600" />
            <span>Basic Product Information</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Title */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={productForm.title}
                onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                placeholder="e.g. 7D Luxury Car Floor Mats or Oxford Leather Shoes"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              />
            </div>

            {/* Brand */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Brand Name
              </label>
              <input
                type="text"
                value={productForm.brand}
                onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                placeholder="e.g. Cardinova or Brand Name"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Category *
              </label>
              <select
                value={productForm.category}
                onChange={(e) => {
                  const newCatId = e.target.value;
                  setProductForm({ ...productForm, category: newCatId, subcategory: '' });
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory (dynamic dropdown or manual generic input) */}
            {(() => {
              const activeCat = categories.find((c) => c._id === productForm.category);
              const availableSubcats = activeCat?.subcategories || [];

              if (availableSubcats.length > 0) {
                return (
                  <div className="space-y-1.5 md:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Subcategory (Optional)
                      </label>
                      <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                        {availableSubcats.length} available in {activeCat?.name}
                      </span>
                    </div>
                    <select
                      value={productForm.subcategory}
                      onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                    >
                      <option value="">-- No Subcategory / General --</option>
                      {availableSubcats.map((sub, idx) => {
                        const subName = typeof sub === 'string' ? sub : sub.name;
                        return (
                          <option key={idx} value={subName}>
                            {subName}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                );
              }

              return (
                <div className="space-y-1.5 md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Subcategory (Optional)
                  </label>
                  <input
                    type="text"
                    value={productForm.subcategory}
                    onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                    placeholder="e.g. Floor Mats or Formal Wear (Optional)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
                  />
                </div>
              );
            })()}
          </div>
        </div>

        {/* Section 2: Pricing & Inventory (Supports Flat Selling Price & % Discount Modes) */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <span>Pricing & Inventory Management</span>
            </div>

            {/* Pricing Mode Selector Toggle */}
            <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleSwitchPricingMode('flat')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  productForm.pricingMode === 'flat'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                ₹ Flat Selling Price
              </button>
              <button
                type="button"
                onClick={() => handleSwitchPricingMode('percent')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  productForm.pricingMode === 'percent'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                % Discount from MRP
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* 1. Original MRP (₹) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Original MRP (₹)
                </label>
                <span className="text-[10px] font-semibold text-slate-400">Printed Price</span>
              </div>
              <input
                type="number"
                value={productForm.originalPrice}
                onChange={(e) => handleMrpChange(e.target.value)}
                placeholder="1999"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              />
            </div>

            {/* 2. Mode-Specific Input: Either Discount % OR Flat Selling Price */}
            {productForm.pricingMode === 'percent' ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-blue-700">
                    Discount (%) *
                  </label>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">
                    Auto-calc Price
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={productForm.discountPercent}
                    onChange={(e) => handleDiscountPercentChange(e.target.value)}
                    placeholder="10"
                    className="w-full bg-blue-50/50 border border-blue-300 rounded-xl px-3 py-2 text-sm font-black focus:ring-2 focus:ring-blue-500 focus:bg-white text-blue-900 pr-8"
                  />
                  <span className="absolute right-3 top-2 text-sm font-black text-blue-500">%</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Selling Price (₹) *
                  </label>
                  {Number(productForm.originalPrice) > 0 &&
                    Number(productForm.basePrice) > Number(productForm.originalPrice) && (
                      <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.2 rounded animate-pulse">
                        ≤ MRP
                      </span>
                    )}
                </div>
                <input
                  type="number"
                  required
                  value={productForm.basePrice}
                  onChange={(e) => handleSellingPriceChange(e.target.value)}
                  placeholder="999"
                  className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:bg-white text-slate-900 ${
                    Number(productForm.originalPrice) > 0 &&
                    Number(productForm.basePrice) > Number(productForm.originalPrice)
                      ? 'border-red-400 focus:ring-red-500 bg-red-50/40 text-red-700'
                      : 'border-slate-200 focus:ring-blue-500'
                  }`}
                />
              </div>
            )}

            {/* 3. Resultant Value: Selling Price (in percent mode) OR Calculated Discount (in flat mode) */}
            {productForm.pricingMode === 'percent' ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Calculated Price (₹)
                  </label>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                    Live
                  </span>
                </div>
                <div className="w-full bg-emerald-50/60 border border-emerald-200 rounded-xl px-3 py-2 text-sm font-black text-emerald-900 flex items-center justify-between">
                  <span>₹{productForm.basePrice ? Number(productForm.basePrice).toLocaleString('en-IN') : '0'}</span>
                  {Number(productForm.originalPrice) > Number(productForm.basePrice) && (
                    <span className="text-[10px] font-bold text-emerald-700">
                      Save ₹{(Number(productForm.originalPrice) - Number(productForm.basePrice)).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Calculated Discount
                  </label>
                  <span className="text-[10px] font-semibold text-slate-400">From MRP</span>
                </div>
                <div className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span>{productForm.discountPercent ? `${productForm.discountPercent}% OFF` : '0%'}</span>
                  {Number(productForm.originalPrice) > Number(productForm.basePrice) && (
                    <span className="text-[10px] font-bold text-emerald-600">
                      Save ₹{(Number(productForm.originalPrice) - Number(productForm.basePrice)).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 4. Stock Quantity (For Non-Variant products) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                placeholder={hasVariants ? 'Managed in matrix' : '100'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              />
            </div>

            {/* 5. Minimum Order Quantity (MOQ) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                MOQ *
              </label>
              <input
                type="number"
                min="1"
                required
                value={productForm.minOrderQuantity || 1}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    minOrderQuantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                  })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
              />
            </div>

            {/* 6. Product SKU (Read-Only with Copy & Regenerate options) */}
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Product SKU
                </label>
                <span className="text-[10px] font-semibold text-slate-400">
                  Auto-generated • Globally unique
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={productForm.sku}
                  placeholder={generatingMainSku ? 'Generating...' : 'e.g. PFM-7K2X9Q'}
                  className="flex-1 min-w-0 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm font-mono font-bold tracking-wider text-slate-800 cursor-default focus:outline-none select-all"
                />
                <button
                  type="button"
                  onClick={() => handleCopySku(productForm.sku, 'main')}
                  disabled={!productForm.sku}
                  title="Copy SKU"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                >
                  {copiedSkuKey === 'main' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRegenerateMainSku}
                  disabled={generatingMainSku}
                  title="Regenerate Unique SKU"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generatingMainSku ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Calculation Preview Banner */}
          {Number(productForm.originalPrice) > 0 && Number(productForm.basePrice) > 0 && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50 border border-blue-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-blue-900 uppercase tracking-wider text-[11px]">
                  Live Price Breakdown:
                </span>
                <span className="text-slate-500 line-through">
                  MRP: ₹{Number(productForm.originalPrice).toLocaleString('en-IN')}
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-black text-slate-900 text-sm">
                  Selling Price: ₹{Number(productForm.basePrice).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {Number(productForm.originalPrice) > Number(productForm.basePrice) ? (
                  <>
                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                      Customer Saves: ₹{(Number(productForm.originalPrice) - Number(productForm.basePrice)).toLocaleString('en-IN')}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-rose-500 text-white font-black px-2.5 py-0.5 rounded-full text-[11px]">
                      {productForm.discountPercent || Math.round(((Number(productForm.originalPrice) - Number(productForm.basePrice)) / Number(productForm.originalPrice)) * 100)}% OFF
                    </span>
                  </>
                ) : Number(productForm.originalPrice) === Number(productForm.basePrice) ? (
                  <span className="text-slate-500 font-semibold text-[11px]">No discount (Selling at full MRP)</span>
                ) : (
                  <span className="text-red-600 font-bold text-[11px] animate-pulse">
                    ⚠️ Error: Selling Price cannot be greater than MRP
                  </span>
                )}
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-500">
            For products without variants, the above SKU and Stock quantity control inventory and out-of-stock indicators.
          </p>
        </div>

        {/* Section 3: Product Showcase Photos */}
        <div className="pt-4 border-t border-slate-100">
          <ImageUploadField
            label="Product Showcase Photos"
            sublabel="Upload primary catalog photos (auto-compressed & cloud-optimized)"
            multiple={true}
            maxWidth={1200}
            maxHeight={1200}
            folder="ecommerce/products"
            value={productForm.images}
            onChange={(imgs) => setProductForm({ ...productForm, images: imgs })}
          />
        </div>

        {/* Section 4: Descriptions & Custom Specifications */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
            <ListPlus className="w-4 h-4 text-purple-600" />
            <span>Descriptions & Custom Specifications</span>
          </div>

          {/* Short Summary */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Short Summary
            </label>
            <input
              type="text"
              value={productForm.shortDescription}
              onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })}
              placeholder="One-line summary for product cards & search previews"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
            />
          </div>

          {/* Full Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Full Description
            </label>
            <textarea
              rows={3}
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder="Enter comprehensive details, overview, usage instructions, or course syllabus."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
            />
          </div>

          {/* Structured Custom Specifications */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Custom Specifications
                </h4>
                <p className="text-[11px] text-slate-500">
                  Dynamic key-value specifications (e.g. Material: Leather, Duration: 3 Months, Compatibility: Swift 2020–2024).
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSpecification}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-blue-500 hover:text-blue-600 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Specification</span>
              </button>
            </div>

            {specifications.length === 0 ? (
              <div className="text-center py-4 px-4 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <p className="text-xs text-slate-500">
                  No custom specifications added yet. Click <span className="font-bold text-slate-700">+ Add Specification</span> to add structured details.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {specifications.map((spec, sIdx) => (
                  <div key={sIdx} className="flex items-center gap-2 sm:gap-3">
                    <input
                      type="text"
                      placeholder="Specification (e.g. Material / Duration)"
                      value={spec.key}
                      onChange={(e) => handleUpdateSpecification(sIdx, 'key', e.target.value)}
                      className="w-2/5 sm:w-1/3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. Leather / 3 Months / Swift 2020-2024)"
                      value={spec.value}
                      onChange={(e) => handleUpdateSpecification(sIdx, 'value', e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecification(sIdx)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      title="Remove specification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Section 5: Custom Attributes & Variants (Optional) */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Custom Attributes & Variants (Optional)
              </h4>
              <p className="text-[11px] text-slate-500">
                Admin can add any custom attribute (Size, Color, Material, Capacity, Duration, Weight). No fixed attribute is forced.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddAttribute}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Custom Attribute</span>
            </button>
          </div>

          {attributes.length === 0 ? (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-blue-900">
              <Info className="w-5 h-5 text-blue-600 shrink-0" />
              <div className="text-xs">
                <span className="font-bold">No custom attributes added.</span> This product is configured as a single non-variant item. If this item has different sizes, colors, or materials, click <strong>+ Add Custom Attribute</strong>.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {attributes.map((attr, idx) => (
                <div key={idx} className="flex items-center gap-2 sm:gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
                  <div className="w-1/3">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Attribute Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Size / Color / Material"
                      value={attr.name}
                      onChange={(e) => handleUpdateAttribute(idx, 'name', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Options (comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. S, M, L, XL or Red, Blue, Black or 100ml, 200ml"
                      value={attr.options}
                      onChange={(e) => handleUpdateAttribute(idx, 'options', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttribute(idx)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer self-end mb-0.5"
                    title="Remove attribute"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {/* Action Bar for Variant Matrix Generation */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleGenerateVariants}
                  disabled={generatingMatrix}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  {generatingMatrix ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Matrix & Unique SKUs...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate Variant Matrix</span>
                    </>
                  )}
                </button>

                {variantsList.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleApplyBasePriceToAllVariants}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      <span>Apply Base Price & MRP to All</span>
                    </button>
                    {productForm.discountPercent && Number(productForm.discountPercent) > 0 && (
                      <button
                        type="button"
                        onClick={handleApplyDiscountPercentToAllVariants}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-all cursor-pointer"
                        title={`Apply ${productForm.discountPercent}% discount to every variant based on their MRP`}
                      >
                        <Percent className="w-3.5 h-3.5" />
                        <span>Apply {productForm.discountPercent}% Discount to All</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClearVariants}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition-all cursor-pointer"
                    >
                      <span>Clear Matrix</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Section 5B: Color Priority & Color Photos (Shown when Color attribute exists) */}
          {orderedColors.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-pink-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Color Priority & Color Photos ({orderedColors.length} Colors)
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    <strong>Priority #1 is your Cover Color:</strong> its photo appears on the catalog/section cards, gets added on direct &quot;Add to Cart&quot;, and is pre-selected on product open.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                {orderedColors.map((cName, cIdx) => {
                  const isCover = cIdx === 0;
                  const imgsForThisColor = colorImages[cName] || [];

                  return (
                    <div
                      key={cName}
                      className={`p-4 rounded-2xl border transition-all ${
                        isCover
                          ? 'bg-amber-50/50 border-amber-300 ring-1 ring-amber-300/60 shadow-xs'
                          : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                              isCover
                                ? 'bg-amber-500 text-white shadow-2xs'
                                : 'bg-slate-800 text-white'
                            }`}
                          >
                            {cIdx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900">
                            Color: <span className="text-blue-600 font-extrabold">{cName}</span>
                          </span>
                          {isCover ? (
                            <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-2xs tracking-tight">
                              <Star className="w-3 h-3 fill-white" />
                              Cover / Priority #1
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 font-semibold bg-white px-2 py-0.5 rounded-md border border-slate-200">
                              Priority #{cIdx + 1}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                          {!isCover && (
                            <button
                              type="button"
                              onClick={() => handleSetColorAsCover(cName)}
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50 text-slate-700 hover:text-amber-800 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                              title={`Set ${cName} as Cover Color`}
                            >
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                              <span>Set as Cover</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={cIdx === 0}
                            onClick={() => handleMoveColorPriority(cIdx, 'up')}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 text-slate-700 transition-all cursor-pointer"
                            title="Increase Priority (Move Up)"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={cIdx === orderedColors.length - 1}
                            onClick={() => handleMoveColorPriority(cIdx, 'down')}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 text-slate-700 transition-all cursor-pointer"
                            title="Decrease Priority (Move Down)"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <ImageUploadField
                        label={`Photos for Color: "${cName}" (${imgsForThisColor.length} uploaded)`}
                        sublabel={
                          isCover
                            ? `Primary Cover Image: The 1st photo here is displayed as the product's catalog cover image and default detail gallery.`
                            : `Gallery photos shown when customer clicks or selects the "${cName}" variant.`
                        }
                        multiple={true}
                        maxWidth={1200}
                        maxHeight={1200}
                        folder="ecommerce/products/colors"
                        value={imgsForThisColor}
                        onChange={(imgs) => {
                          setColorImages((prev) => ({
                            ...prev,
                            [cName]: imgs,
                          }));
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 6: Variant Matrix Table (Only displayed after generating variants) */}
          {variantsList.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Variant Matrix ({variantsList.length} Combinations)
                </h4>
                <span className="text-[11px] text-slate-500 font-medium">
                  Set combination-specific selling prices, MRP, SKU, and stock.
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider sticky top-0 z-10 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Combination</th>
                      <th className="py-2.5 px-3">Selling Price (₹)</th>
                      <th className="py-2.5 px-3">MRP (₹)</th>
                      <th className="py-2.5 px-3">SKU</th>
                      <th className="py-2.5 px-3">Stock</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {variantsList.map((v, vIdx) => {
                      const vAttrs = v.attributes || {};
                      return (
                        <tr key={vIdx} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-800 whitespace-nowrap">
                            {Object.entries(vAttrs).map(([k, val]) => `${k}: ${val}`).join(' | ')}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={v.price}
                                onChange={(e) => {
                                  const updated = [...variantsList];
                                  updated[vIdx].price = e.target.value;
                                  setVariantsList(updated);
                                }}
                                className="w-24 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold"
                              />
                              {Number(v.originalPrice) > Number(v.price) && (
                                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded shrink-0">
                                  {Math.round(
                                    ((Number(v.originalPrice) - Number(v.price)) /
                                      Number(v.originalPrice)) *
                                      100
                                  )}
                                  % OFF
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              value={v.originalPrice}
                              onChange={(e) => {
                                const updated = [...variantsList];
                                updated[vIdx].originalPrice = e.target.value;
                                setVariantsList(updated);
                              }}
                              className="w-24 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1 min-w-[205px]">
                              <input
                                type="text"
                                readOnly
                                value={v.sku}
                                placeholder="PFM-XXXXXX"
                                className="w-28 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-mono font-bold tracking-wider text-slate-800 cursor-default focus:outline-none select-all"
                              />
                              <button
                                type="button"
                                onClick={() => handleCopySku(v.sku, `variant_${vIdx}`)}
                                disabled={!v.sku}
                                title="Copy Variant SKU"
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 transition-colors cursor-pointer"
                              >
                                {copiedSkuKey === `variant_${vIdx}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRegenerateVariantSku(vIdx)}
                                disabled={regeneratingVariantIdx === vIdx}
                                title="Regenerate Variant SKU"
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 disabled:opacity-50 transition-colors cursor-pointer"
                              >
                                <RefreshCw
                                  className={`w-3.5 h-3.5 ${
                                    regeneratingVariantIdx === vIdx ? 'animate-spin' : ''
                                  }`}
                                />
                              </button>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              value={v.stock}
                              onChange={(e) => {
                                const updated = [...variantsList];
                                updated[vIdx].stock = e.target.value;
                                setVariantsList(updated);
                              }}
                              className="w-20 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveVariantRow(vIdx)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete combination"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCloseForm}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              <ButtonSpinner size="sm" text="Saving Product..." />
            ) : editingProductId ? (
              'Save Product Changes'
            ) : (
              'Publish Product'
            )}
          </button>
        </div>
      </form>
    );
  }

  // Render Products Catalog Table
  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products by title, brand, or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
            />
          </div>

          <div className="w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleOpenAddForm}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Catalog Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Catalog Products ({filteredProducts.length})
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            Universal Catalog active
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Package className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No products found</p>
            <p className="text-xs text-slate-400">
              {searchQuery || selectedCategory
                ? 'Try adjusting your search or category filter.'
                : 'Click "Add New Product" to publish your first item.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Inventory & SKU</th>
                  <th className="py-3 px-4">Variants / Attributes</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const hasVariantList = p.variants?.length > 0;
                  const totalVariantStock = hasVariantList
                    ? p.variants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0)
                    : null;

                  return (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 overflow-hidden relative shrink-0">
                            <CommonImage
                              src={getProductCoverImage(p)}
                              alt={p.title}
                              wrapperClassName="w-full h-full"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-xs truncate max-w-xs">
                              {p.title}
                            </div>
                            <div className="text-[11px] text-slate-400">{p.brand || 'No brand'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-600">
                        <div>{p.category?.name || 'Unassigned'}</div>
                        {p.subcategory && (
                          <div className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.5 rounded-md inline-block mt-0.5 border border-blue-100">
                            {p.subcategory}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-black text-slate-900">
                        <div>₹{p.basePrice}</div>
                        {p.minOrderQuantity > 1 && (
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                            MOQ: {p.minOrderQuantity}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        <div className="font-semibold text-xs">
                          {hasVariantList ? (
                            <span className="text-emerald-700 font-bold">{totalVariantStock} in stock</span>
                          ) : (
                            <span>{p.stock !== undefined ? `${p.stock} in stock` : '—'}</span>
                          )}
                        </div>
                        {p.sku && (
                          <div className="text-[10px] text-slate-400 font-mono">
                            SKU: {p.sku}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 items-center">
                          {(p.defaultColor || p.colorPriority?.[0]) && (
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 font-bold px-2 py-0.5 rounded text-[10px] inline-flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                              Cover: {p.defaultColor || p.colorPriority[0]}
                            </span>
                          )}
                          {hasVariantList ? (
                            <span className="bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200 text-[10px]">
                              {p.variants.length} Variants
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Single product</span>
                          )}
                          {p.attributes?.map((attr, idx) => (
                            <span
                              key={idx}
                              className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px]"
                            >
                              {attr.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEditForm(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold text-[11px] transition-all cursor-pointer"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-[11px] transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
