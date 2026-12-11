const Category = require('../models/Category');
const { deleteFromCloudinary } = require('../utils/cloudinary');
const cache = require('../utils/cache');
const { checkIsAdmin } = require('../middlewares/authMiddleware');
const { capitalizeWords } = require('../utils/stringHelper');

// Helper to normalize and deduplicate subcategories
const parseSubcategories = (subcats) => {
  if (!Array.isArray(subcats)) return [];
  const list = [];
  const seen = new Set();
  for (const item of subcats) {
    let name = '';
    let slug = '';
    if (typeof item === 'string') {
      name = capitalizeWords(item);
    } else if (item && typeof item === 'object') {
      name = capitalizeWords(item.name || '');
      slug = (item.slug || '').trim();
    }
    if (!name) continue;
    if (!slug) {
      slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      list.push({ name, slug });
    }
  }
  return list;
};

// @desc    Get all active categories (or all categories if Admin)
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    let isAdminUser = false;
    if (req.query.admin === 'true' || req.query.all === 'true') {
      isAdminUser = await checkIsAdmin(req);
    }

    const cacheKey = `categories_${isAdminUser ? 'admin' : 'active'}`;
    const cachedCategories = cache.get(cacheKey);
    if (cachedCategories) {
      return res.json(cachedCategories);
    }

    const filter = isAdminUser ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });
    const responsePayload = {
      success: true,
      count: categories.length,
      data: categories,
    };

    cache.set(cacheKey, responsePayload, 300);
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single category by slug
// @route   GET /api/categories/:slug
// @access  Public
const getCategoryBySlug = async (req, res) => {
  try {
    const cacheKey = `category_slug_${req.params.slug}`;
    const cachedCat = cache.get(cacheKey);
    if (cachedCat) {
      return res.json(cachedCat);
    }

    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const responsePayload = { success: true, data: category };
    cache.set(cacheKey, responsePayload, 300);
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new category (Admin)
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  try {
    const { name, slug, description, image, displayOrder, subcategories, isActive, parentCategoryId } = req.body;

    const cleanName = capitalizeWords(name);

    // If parentCategoryId is provided, add as a subcategory under the parent!
    if (parentCategoryId) {
      const parent = await Category.findById(parentCategoryId);
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }

      const subName = cleanName;
      const subSlug = slug || subName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

      // Check if subcategory already exists
      const exists = parent.subcategories.some(
        (s) => s.name.toLowerCase() === subName.toLowerCase() || s.slug === subSlug
      );
      if (exists) {
        return res.status(400).json({
          success: false,
          message: `Subcategory "${subName}" already exists under ${parent.name}`,
        });
      }

      parent.subcategories.push({ name: subName, slug: subSlug });
      await parent.save();

      cache.clearPrefix('categories_');
      cache.clearPrefix('category_');
      cache.clearPrefix('products_');

      return res.status(201).json({
        success: true,
        message: `Subcategory "${subName}" added under ${parent.name}`,
        data: parent,
      });
    }

    const finalSlug = slug || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingCategory = await Category.findOne({ slug: finalSlug });
    if (existingCategory) {
      return res.status(400).json({ success: false, message: 'Category slug already exists' });
    }

    const parsedSubcategories = parseSubcategories(subcategories);

    const category = await Category.create({
      name: cleanName,
      slug: finalSlug,
      description,
      image,
      displayOrder: displayOrder !== undefined ? Number(displayOrder) || 0 : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      subcategories: parsedSubcategories,
    });

    // Invalidate categories and products caches so UI reflects new category immediately
    cache.clearPrefix('categories_');
    cache.clearPrefix('category_');
    cache.clearPrefix('products_');

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete category (Admin)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    const oldImage = category.image;
    await category.deleteOne();

    // Instantly invalidate categories and products caches
    cache.clearPrefix('categories_');
    cache.clearPrefix('category_');
    cache.clearPrefix('products_');

    if (oldImage) {
      deleteFromCloudinary(oldImage).catch((err) =>
        console.error('[Cloudinary] Error deleting category image on delete:', err.message)
      );
    }

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update category (Admin)
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const { name, description, image, displayOrder, subcategories, isActive } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const oldImage = category.image;

    if (name) {
      category.name = capitalizeWords(name);
      category.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (displayOrder !== undefined) category.displayOrder = Number(displayOrder) || 0;
    if (isActive !== undefined) category.isActive = Boolean(isActive);
    if (subcategories !== undefined) {
      category.subcategories = parseSubcategories(subcategories);
    }

    await category.save();

    // Instantly invalidate categories and products caches
    cache.clearPrefix('categories_');
    cache.clearPrefix('category_');
    cache.clearPrefix('products_');

    // If image changed and old image existed, delete old from Cloudinary
    if (image !== undefined && oldImage && oldImage !== image) {
      deleteFromCloudinary(oldImage).catch((err) =>
        console.error('[Cloudinary] Error deleting old category image on update:', err.message)
      );
    }

    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reorder categories (Admin)
// @route   PUT /api/categories/reorder
// @access  Private/Admin
const reorderCategories = async (req, res) => {
  try {
    const { orders } = req.body;
    if (!Array.isArray(orders)) {
      return res.status(400).json({ success: false, message: 'Invalid orders payload' });
    }

    const bulkOps = orders.map((item, index) => ({
      updateOne: {
        filter: { _id: item.id || item._id },
        update: { $set: { displayOrder: item.displayOrder !== undefined ? Number(item.displayOrder) : index } },
      },
    }));

    if (bulkOps.length > 0) {
      await Category.bulkWrite(bulkOps);
    }

    cache.clearPrefix('categories_');
    cache.clearPrefix('category_');
    cache.clearPrefix('products_');

    res.json({ success: true, message: 'Category display order updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add subcategory to a category (Admin)
// @route   POST /api/categories/:id/subcategories
// @access  Private/Admin
const addSubcategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Subcategory name is required' });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const trimmedName = name.trim();
    const slug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const exists = category.subcategories.some(
      (s) => s.name.toLowerCase() === trimmedName.toLowerCase() || s.slug === slug
    );
    if (exists) {
      return res.status(400).json({ success: false, message: `Subcategory "${trimmedName}" already exists` });
    }

    category.subcategories.push({ name: trimmedName, slug });
    await category.save();

    cache.clearPrefix('categories_');
    cache.clearPrefix('category_');
    cache.clearPrefix('products_');

    res.json({ success: true, data: category, message: 'Subcategory added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove subcategory from a category (Admin)
// @route   DELETE /api/categories/:id/subcategories/:subSlug
// @access  Private/Admin
const removeSubcategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const subSlug = req.params.subSlug.toLowerCase();
    category.subcategories = category.subcategories.filter(
      (s) => s.slug !== subSlug && s.name.toLowerCase() !== subSlug
    );
    await category.save();

    cache.clearPrefix('categories_');
    cache.clearPrefix('category_');
    cache.clearPrefix('products_');

    res.json({ success: true, data: category, message: 'Subcategory removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  reorderCategories,
  addSubcategory,
  removeSubcategory,
  deleteCategory,
};

