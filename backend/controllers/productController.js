const Product = require('../models/Product');
const Category = require('../models/Category');
const { deleteMultipleFromCloudinary } = require('../utils/cloudinary');
const cache = require('../utils/cache');
const MESSAGES = require('../constants/messages');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { checkIsAdmin } = require('../middlewares/authMiddleware');
const {
  isSkuExistsInDb,
  generateUniqueSku,
  generateUniqueSkuBatch,
} = require('../utils/skuGenerator');
const { capitalizeWords, capitalizeFirstLetter } = require('../utils/stringHelper');

// Helper to gather all image URLs from a product document
const collectProductImages = (prod) => {
  if (!prod) return [];
  const list = [];
  if (Array.isArray(prod.images)) list.push(...prod.images);
  if (Array.isArray(prod.variants)) {
    prod.variants.forEach((v) => {
      if (Array.isArray(v.images)) list.push(...v.images);
    });
  }
  if (prod.colorImages) {
    if (prod.colorImages instanceof Map) {
      for (const imgs of prod.colorImages.values()) {
        if (Array.isArray(imgs)) list.push(...imgs);
      }
    } else if (typeof prod.colorImages === 'object') {
      Object.values(prod.colorImages).forEach((imgs) => {
        if (Array.isArray(imgs)) list.push(...imgs);
      });
    }
  }
  return [...new Set(list.filter(Boolean))];
};

// @desc    Get all products with filters, search, and pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const {
      q,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      isFeatured,
      tag,
      sort,
      page = 1,
      limit = 500,
    } = req.query;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(1000, Math.max(1, Number(limit) || 500));

    // Check if requester is genuinely an authenticated Admin before showing inactive products
    let isAdminUser = false;
    if (req.query.admin === 'true' || req.query.all === 'true') {
      isAdminUser = await checkIsAdmin(req);
    }

    // Canonical cache key using only whitelisted sanitized query parameters
    const canonicalParams = {
      q: (q || '').trim(),
      category: (category || '').trim(),
      subcategory: (subcategory || '').trim(),
      brand: (brand || '').trim(),
      minPrice: minPrice || '',
      maxPrice: maxPrice || '',
      isFeatured: isFeatured === 'true',
      tag: (tag || '').trim(),
      sort: (sort || '').trim(),
      page: pageNum,
      limit: limitNum,
      admin: isAdminUser,
    };
    const cacheKey = `products_list_${JSON.stringify(canonicalParams)}`;
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return res.json(cachedData);
    }

    const query = { isDeleted: { $ne: true } };
    if (!isAdminUser) {
      query.isActive = true;
    }

    // Search query with ReDoS sanitization (escapes regex special characters)
    if (q && typeof q === 'string') {
      const sanitizedQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (sanitizedQ) {
        query.$or = [
          { title: { $regex: sanitizedQ, $options: 'i' } },
          { description: { $regex: sanitizedQ, $options: 'i' } },
          { brand: { $regex: sanitizedQ, $options: 'i' } },
        ];
      }
    }

    // Category filter by slug or ID
    if (category) {
      const foundCategory = await Category.findOne({
        $or: [{ slug: category }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }],
      });
      if (foundCategory) {
        query.category = foundCategory._id;
      }
    }

    // Subcategory filter with sanitization
    if (subcategory && typeof subcategory === 'string') {
      const sanitizedSub = subcategory.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (sanitizedSub) {
        query.subcategory = { $regex: new RegExp(`^${sanitizedSub}$`, 'i') };
      }
    }

    // Brand filter with sanitization
    if (brand && typeof brand === 'string') {
      const sanitizedBrand = brand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (sanitizedBrand) {
        query.brand = { $regex: new RegExp(`^${sanitizedBrand}$`, 'i') };
      }
    }

    // Featured filter
    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    // Tag filter
    if (tag) {
      query.tags = tag;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.basePrice = {};
      if (minPrice) query.basePrice.$gte = Math.max(0, Number(minPrice));
      if (maxPrice) query.basePrice.$lte = Math.max(0, Number(maxPrice));
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // default newest
    if (sort === 'price-asc') sortOptions = { basePrice: 1 };
    else if (sort === 'price-desc') sortOptions = { basePrice: -1 };
    else if (sort === 'discount') sortOptions = { discountPercentage: -1 };

    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const responsePayload = {
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      data: products,
    };

    cache.set(cacheKey, responsePayload, 300);
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = async (req, res) => {
  try {
    const rawSlug = req.params.slug || '';
    const cleanSlug = decodeURIComponent(rawSlug).trim().toLowerCase();
    const cacheKey = `product_slug_${cleanSlug}`;
    const cachedProduct = cache.get(cacheKey);
    if (cachedProduct) {
      return res.json(cachedProduct);
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(cleanSlug);
    const query = {
      $or: [
        { slug: cleanSlug },
        ...(isObjectId ? [{ _id: cleanSlug }] : [])
      ],
      isActive: true,
      isDeleted: { $ne: true },
    };

    const product = await Product.findOne(query).populate('category', 'name slug description');

    if (!product) {
      return res.status(404).json({ success: false, message: MESSAGES.PRODUCT.NOT_FOUND });
    }

    const responsePayload = { success: true, data: product };
    cache.set(cacheKey, responsePayload, 300);
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res) => {
  try {
    const cacheKey = 'products_featured';
    const cachedFeatured = cache.get(cacheKey);
    if (cachedFeatured) {
      return res.json(cachedFeatured);
    }

    const products = await Product.find({ isActive: true, isDeleted: { $ne: true }, isFeatured: true })
      .populate('category', 'name slug')
      .limit(8)
      .sort({ createdAt: -1 });

    const responsePayload = { success: true, count: products.length, data: products };
    cache.set(cacheKey, responsePayload, 300);
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const {
      title,
      slug,
      brand,
      category,
      subcategory,
      description,
      shortDescription,
      images,
      basePrice,
      originalPrice,
      pricingMode,
      sku,
      stock,
      specifications,
      attributes,
      variants,
      colorImages,
      defaultColor,
      colorPriority,
      isFeatured,
      tags,
      minOrderQuantity,
      whatsappCustomNumber,
      hsnCode,
      gstRate,
    } = req.body;

    if (originalPrice && Number(basePrice) > Number(originalPrice)) {
      return res.status(400).json({
        success: false,
        message: 'Direct Selling Price cannot be greater than Original MRP',
      });
    }

    if (Array.isArray(variants)) {
      for (const v of variants) {
        if (v.originalPrice && Number(v.price) > Number(v.originalPrice)) {
          return res.status(400).json({
            success: false,
            message: `Variant selling price (₹${v.price}) cannot be greater than its MRP (₹${v.originalPrice})`,
          });
        }
      }
    }

    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingProduct = await Product.findOne({ slug: finalSlug });
    if (existingProduct) {
      return res.status(400).json({ success: false, message: 'Product slug already exists' });
    }

    // Enforce global SKU uniqueness in database before saving (Product & all Variants)
    const sessionUsedSkus = new Set();
    let finalProductSku = sku ? String(sku).trim().toUpperCase() : '';
    if (!finalProductSku || sessionUsedSkus.has(finalProductSku) || (await isSkuExistsInDb(Product, finalProductSku))) {
      finalProductSku = await generateUniqueSku(Product, title, { usedSkusSet: sessionUsedSkus });
    } else {
      sessionUsedSkus.add(finalProductSku);
    }

    const processedVariants = Array.isArray(variants) ? [...variants] : [];
    for (let i = 0; i < processedVariants.length; i++) {
      let vSku = processedVariants[i].sku ? String(processedVariants[i].sku).trim().toUpperCase() : '';
      if (!vSku || sessionUsedSkus.has(vSku) || (await isSkuExistsInDb(Product, vSku))) {
        vSku = await generateUniqueSku(Product, title, { usedSkusSet: sessionUsedSkus });
      } else {
        sessionUsedSkus.add(vSku);
      }
      processedVariants[i] = { ...processedVariants[i], sku: vSku };
    }

    const product = await Product.create({
      title: capitalizeFirstLetter(title),
      slug: finalSlug,
      brand: capitalizeWords(brand),
      category,
      subcategory: subcategory ? capitalizeWords(subcategory) : '',
      description,
      shortDescription,
      images: images && images.length ? images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop'],
      basePrice,
      originalPrice: originalPrice || basePrice,
      pricingMode: pricingMode === 'percent' ? 'percent' : 'flat',
      sku: finalProductSku,
      hsnCode: hsnCode ? String(hsnCode).trim() : '',
      gstRate: gstRate !== undefined ? Math.max(0, Math.min(28, Number(gstRate) || 18)) : 18,
      stock: stock !== undefined ? Math.max(0, Number(stock) || 0) : 0,
      specifications: Array.isArray(specifications)
        ? specifications.filter((s) => s && (s.key?.trim() || s.value?.trim())).map((s) => ({
            key: String(s.key || '').trim(),
            value: String(s.value || '').trim(),
          }))
        : [],
      attributes: attributes || [],
      variants: processedVariants,
      colorImages: colorImages || {},
      defaultColor: defaultColor ? String(defaultColor).trim() : '',
      colorPriority: Array.isArray(colorPriority) ? colorPriority : [],
      isFeatured: Boolean(isFeatured),
      tags: tags || [],
      minOrderQuantity: minOrderQuantity ? Math.max(1, Number(minOrderQuantity) || 1) : 1,
      whatsappCustomNumber: whatsappCustomNumber || '',
    });

    // Instantly invalidate cache so new product reflects immediately on the UI!
    cache.clearPrefix('products_');
    cache.clearPrefix('product_');
    cache.clearPrefix('sections_');
    cache.clearPrefix('section_');

    res.status(201).json({ success: true, message: MESSAGES.PRODUCT.CREATED, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: MESSAGES.PRODUCT.NOT_FOUND });
    }

    const {
      title,
      brand,
      category,
      subcategory,
      description,
      shortDescription,
      images,
      basePrice,
      originalPrice,
      pricingMode,
      sku,
      stock,
      specifications,
      attributes,
      variants,
      colorImages,
      defaultColor,
      colorPriority,
      isFeatured,
      tags,
      minOrderQuantity,
      whatsappCustomNumber,
      hsnCode,
      gstRate,
    } = req.body;

    const targetBasePrice = basePrice !== undefined ? Number(basePrice) : product.basePrice;
    const targetOriginalPrice = originalPrice !== undefined ? Number(originalPrice) : product.originalPrice;

    if (targetOriginalPrice && targetBasePrice > targetOriginalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Direct Selling Price cannot be greater than Original MRP',
      });
    }

    if (Array.isArray(variants)) {
      for (const v of variants) {
        if (v.originalPrice && Number(v.price) > Number(v.originalPrice)) {
          return res.status(400).json({
            success: false,
            message: `Variant selling price (₹${v.price}) cannot be greater than its MRP (₹${v.originalPrice})`,
          });
        }
      }
    }

    const oldImages = collectProductImages(product);

    if (title && title !== product.title) {
      product.title = capitalizeFirstLetter(title);
      product.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    if (brand !== undefined) product.brand = capitalizeWords(brand);
    if (category) product.category = category;
    if (subcategory !== undefined) product.subcategory = subcategory ? capitalizeWords(subcategory) : '';
    if (description !== undefined) product.description = description;
    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (images !== undefined) product.images = images;
    if (basePrice !== undefined) product.basePrice = Number(basePrice);
    if (originalPrice !== undefined) product.originalPrice = Number(originalPrice);
    if (pricingMode !== undefined) product.pricingMode = pricingMode === 'percent' ? 'percent' : 'flat';

    // Enforce global SKU uniqueness in DB while preserving existing SKU when editing product name
    const sessionUsedSkus = new Set();
    const effectiveTitleForSku = title || product.title;

    if (sku !== undefined) {
      let candidateSku = String(sku).trim().toUpperCase();
      if (!candidateSku) {
        candidateSku = product.sku ? String(product.sku).trim().toUpperCase() : '';
      }
      if (
        !candidateSku ||
        sessionUsedSkus.has(candidateSku) ||
        (await isSkuExistsInDb(Product, candidateSku, product._id))
      ) {
        candidateSku = await generateUniqueSku(Product, effectiveTitleForSku, {
          excludeProductId: product._id,
          usedSkusSet: sessionUsedSkus,
        });
      } else {
        sessionUsedSkus.add(candidateSku);
      }
      product.sku = candidateSku;
    } else if (!product.sku) {
      product.sku = await generateUniqueSku(Product, effectiveTitleForSku, {
        excludeProductId: product._id,
        usedSkusSet: sessionUsedSkus,
      });
    } else {
      sessionUsedSkus.add(String(product.sku).trim().toUpperCase());
    }

    if (stock !== undefined) product.stock = Math.max(0, Number(stock) || 0);
    if (specifications !== undefined) {
      product.specifications = Array.isArray(specifications)
        ? specifications.filter((s) => s && (s.key?.trim() || s.value?.trim())).map((s) => ({
            key: String(s.key || '').trim(),
            value: String(s.value || '').trim(),
          }))
        : [];
    }
    if (attributes !== undefined) product.attributes = attributes;
    if (variants !== undefined) {
      const processedVariants = Array.isArray(variants) ? [...variants] : [];
      for (let i = 0; i < processedVariants.length; i++) {
        let vSku = processedVariants[i].sku ? String(processedVariants[i].sku).trim().toUpperCase() : '';
        if (
          !vSku ||
          sessionUsedSkus.has(vSku) ||
          (await isSkuExistsInDb(Product, vSku, product._id))
        ) {
          vSku = await generateUniqueSku(Product, effectiveTitleForSku, {
            excludeProductId: product._id,
            usedSkusSet: sessionUsedSkus,
          });
        } else {
          sessionUsedSkus.add(vSku);
        }
        processedVariants[i] = { ...processedVariants[i], sku: vSku };
      }
      product.variants = processedVariants;
    }
    if (colorImages !== undefined) {
      product.colorImages = colorImages;
      product.markModified('colorImages');
    }
    if (defaultColor !== undefined) product.defaultColor = String(defaultColor || '').trim();
    if (colorPriority !== undefined) product.colorPriority = Array.isArray(colorPriority) ? colorPriority : [];
    if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
    if (tags !== undefined) product.tags = tags;
    if (minOrderQuantity !== undefined) product.minOrderQuantity = Math.max(1, Number(minOrderQuantity) || 1);
    if (whatsappCustomNumber !== undefined) product.whatsappCustomNumber = whatsappCustomNumber;
    if (hsnCode !== undefined) product.hsnCode = String(hsnCode || '').trim();
    if (gstRate !== undefined) product.gstRate = Math.max(0, Math.min(28, Number(gstRate) || 18));

    await product.save();

    // Instantly invalidate cache so edits reflect immediately on the UI!
    cache.clearPrefix('products_');
    cache.clearPrefix('product_');
    cache.clearPrefix('sections_');
    cache.clearPrefix('section_');

    // Check for any images that were removed during this update and delete them from Cloudinary
    const currentImages = collectProductImages(product);
    const removedImages = oldImages.filter((img) => !currentImages.includes(img));
    if (removedImages.length > 0) {
      deleteMultipleFromCloudinary(removedImages).catch((err) =>
        console.error('[Cloudinary] Error removing obsolete product images:', err.message)
      );
    }

    res.json({ success: true, message: MESSAGES.PRODUCT.UPDATED, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Soft-delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: MESSAGES.PRODUCT.NOT_FOUND });
    }

    // Soft delete: keep document and Cloudinary images safe for orders & cart
    product.isDeleted = true;
    product.isActive = false;
    product.deletedAt = new Date();
    await product.save();

    // Instantly invalidate cache so UI reflects deletion
    cache.clearPrefix('products_');
    cache.clearPrefix('product_');
    cache.clearPrefix('sections_');
    cache.clearPrefix('section_');

    res.json({
      success: true,
      message: MESSAGES.PRODUCT.SOFT_DELETED,
      data: { id: product._id, isDeleted: true },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Restore soft-deleted product (Admin)
// @route   PUT /api/products/:id/restore
// @access  Private/Admin
const restoreProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: MESSAGES.PRODUCT.NOT_FOUND });
    }

    product.isDeleted = false;
    product.isActive = true;
    product.deletedAt = null;
    await product.save();

    // Instantly invalidate cache so restored product reflects on UI
    cache.clearPrefix('products_');
    cache.clearPrefix('product_');
    cache.clearPrefix('sections_');
    cache.clearPrefix('section_');

    res.json({
      success: true,
      message: MESSAGES.PRODUCT.RESTORED,
      data: product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Validate cart items (check for soft-deletion, inactivity, stock limits, and price changes)
// @route   POST /api/products/validate-cart
// @access  Public
const validateCart = async (req, res) => {
  try {
    const { items = [] } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.json({
        success: true,
        validItems: [],
        removedItems: [],
        updatedItems: [],
      });
    }

    const productIds = items
      .map((item) => item.productId || item._id)
      .filter((id) => id && typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/));

    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map();
    products.forEach((p) => productMap.set(p._id.toString(), p));

    const validItems = [];
    const removedItems = [];
    const updatedItems = [];

    for (const item of items) {
      const pId = (item.productId || item._id)?.toString();
      const product = productMap.get(pId);

      // Check soft-delete or deactivated
      if (!product || product.isDeleted === true || product.isActive === false) {
        removedItems.push({
          key: item.key,
          productId: pId,
          title: item.title || product?.title || 'Selected Item',
          reason: 'Item is no longer available',
        });
        continue;
      }

      // Check variant matching if size/color provided
      let currentPrice = product.basePrice;
      let currentMrp = product.originalPrice || product.basePrice;
      let currentStock = product.stock !== undefined ? product.stock : (product.stockQuantity !== undefined ? product.stockQuantity : 99);

      if (Array.isArray(product.variants) && product.variants.length > 0 && (item.size || item.color)) {
        const matchedV = product.variants.find((v) => {
          let sizeMatch = true;
          let colorMatch = true;
          if (item.size && v.attributes) {
            const vSize = v.attributes.get ? v.attributes.get('Size') || v.attributes.get('size') : (v.attributes.Size || v.attributes.size);
            if (vSize && vSize !== item.size) sizeMatch = false;
          }
          if (item.color && v.attributes) {
            const vColor = v.attributes.get ? v.attributes.get('Color') || v.attributes.get('color') : (v.attributes.Color || v.attributes.color);
            if (vColor && vColor !== item.color) colorMatch = false;
          }
          return sizeMatch && colorMatch;
        });

        if (matchedV) {
          if (matchedV.price !== undefined) currentPrice = matchedV.price;
          if (matchedV.originalPrice !== undefined) currentMrp = matchedV.originalPrice;
          if (matchedV.stock !== undefined) currentStock = matchedV.stock;
        }
      }

      // Check stock boundary: if stock is 0, item is out of stock
      if (currentStock <= 0) {
        removedItems.push({
          key: item.key,
          productId: pId,
          title: product.title,
          reason: 'Item is currently out of stock',
        });
        continue;
      }

      // Adjust quantity if exceeds stock
      const requestedQty = Math.max(1, Number(item.quantity) || 1);
      const adjustedQty = Math.min(requestedQty, currentStock);

      const updatedItem = {
        ...item,
        productId: product._id.toString(),
        title: product.title,
        slug: product.slug,
        price: currentPrice,
        mrp: currentMrp,
        image: item.image || product.images?.[0] || '',
        quantity: adjustedQty,
        maxStock: currentStock,
      };

      if (adjustedQty !== requestedQty || currentPrice !== item.price) {
        updatedItems.push({
          key: item.key,
          title: product.title,
          oldQty: requestedQty,
          newQty: adjustedQty,
          oldPrice: item.price,
          newPrice: currentPrice,
        });
      }

      validItems.push(updatedItem);
    }

    return res.json({
      success: true,
      validItems,
      removedItems,
      updatedItems,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate globally unique SKU(s) verified against DB (Admin)
// @route   POST /api/products/generate-sku
// @access  Private/Admin
const generateSku = async (req, res) => {
  try {
    const { title = '', count = 1, excludeSkus = [] } = req.body;
    const skus = await generateUniqueSkuBatch(Product, title, count, {
      excludeSkus,
    });
    return res.json({
      success: true,
      sku: skus[0] || '',
      skus,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
  validateCart,
  generateSku,
};
