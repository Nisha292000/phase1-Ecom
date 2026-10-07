const Product = require('../models/Product');
const Category = require('../models/Category');
const { deleteMultipleFromCloudinary } = require('../utils/cloudinary');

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
      brand,
      minPrice,
      maxPrice,
      isFeatured,
      tag,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true };

    // Search query
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
      ];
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

    // Brand filter
    if (brand) {
      query.brand = { $regex: new RegExp(`^${brand}$`, 'i') };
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
      if (minPrice) query.basePrice.$gte = Number(minPrice);
      if (maxPrice) query.basePrice.$lte = Number(maxPrice);
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // default newest
    if (sort === 'price-asc') sortOptions = { basePrice: 1 };
    else if (sort === 'price-desc') sortOptions = { basePrice: -1 };
    else if (sort === 'discount') sortOptions = { discountPercentage: -1 };

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: products,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate('category', 'name slug description');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, isFeatured: true })
      .populate('category', 'name slug')
      .limit(8)
      .sort({ createdAt: -1 });

    res.json({ success: true, count: products.length, data: products });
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
      description,
      shortDescription,
      images,
      basePrice,
      originalPrice,
      attributes,
      variants,
      colorImages,
      isFeatured,
      tags,
      minOrderQuantity,
      whatsappCustomNumber,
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

    const product = await Product.create({
      title,
      slug: finalSlug,
      brand,
      category,
      description,
      shortDescription,
      images: images && images.length ? images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop'],
      basePrice,
      originalPrice: originalPrice || basePrice,
      attributes: attributes || [],
      variants: variants || [],
      colorImages: colorImages || {},
      isFeatured: Boolean(isFeatured),
      tags: tags || [],
      minOrderQuantity: minOrderQuantity ? Math.max(1, Number(minOrderQuantity) || 1) : 1,
      whatsappCustomNumber: whatsappCustomNumber || '',
    });

    res.status(201).json({ success: true, data: product });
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
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const {
      title,
      brand,
      category,
      description,
      shortDescription,
      images,
      basePrice,
      originalPrice,
      attributes,
      variants,
      colorImages,
      isFeatured,
      tags,
      minOrderQuantity,
      whatsappCustomNumber,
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
      product.title = title;
      product.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    if (brand !== undefined) product.brand = brand;
    if (category) product.category = category;
    if (description !== undefined) product.description = description;
    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (images !== undefined) product.images = images;
    if (basePrice !== undefined) product.basePrice = Number(basePrice);
    if (originalPrice !== undefined) product.originalPrice = Number(originalPrice);
    if (attributes !== undefined) product.attributes = attributes;
    if (variants !== undefined) product.variants = variants;
    if (colorImages !== undefined) {
      product.colorImages = colorImages;
      product.markModified('colorImages');
    }
    if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
    if (tags !== undefined) product.tags = tags;
    if (minOrderQuantity !== undefined) product.minOrderQuantity = Math.max(1, Number(minOrderQuantity) || 1);
    if (whatsappCustomNumber !== undefined) product.whatsappCustomNumber = whatsappCustomNumber;

    await product.save();

    // Check for any images that were removed during this update and delete them from Cloudinary
    const currentImages = collectProductImages(product);
    const removedImages = oldImages.filter((img) => !currentImages.includes(img));
    if (removedImages.length > 0) {
      deleteMultipleFromCloudinary(removedImages).catch((err) =>
        console.error('[Cloudinary] Error removing obsolete product images:', err.message)
      );
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    // Collect all associated images before deleting product
    const imagesToDelete = collectProductImages(product);

    await product.deleteOne();

    // Delete all images from Cloudinary to keep storage free
    if (imagesToDelete.length > 0) {
      deleteMultipleFromCloudinary(imagesToDelete).catch((err) =>
        console.error('[Cloudinary] Error deleting product images on deletion:', err.message)
      );
    }

    res.json({ success: true, message: 'Product and associated Cloudinary images deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
