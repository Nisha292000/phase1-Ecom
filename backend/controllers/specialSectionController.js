const SpecialSection = require('../models/SpecialSection');

// Helper to slugify
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');

// @desc    Get active date-valid special sections for homepage (sliced by maxProductsOnHome)
// @route   GET /api/special-sections
// @access  Public
const getActiveSpecialSections = async (req, res) => {
  try {
    const now = new Date();

    const sections = await SpecialSection.find({
      isActive: true,
      $and: [
        {
          $or: [{ startDate: null }, { startDate: { $lte: now } }],
        },
        {
          $or: [{ endDate: null }, { endDate: { $gte: now } }],
        },
      ],
    })
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate({
        path: 'items.product',
        select: 'title slug brand images basePrice originalPrice discountPercentage isFeatured isActive tags category',
        populate: { path: 'category', select: 'name slug' },
      });

    // Format items: remove broken/inactive products, sort by sequence, and slice for homepage
    const formatted = sections.map((sec) => {
      const obj = sec.toObject();
      // Keep only valid populated products
      const validItems = (obj.items || [])
        .filter((item) => item.product && item.product._id && item.product.isActive !== false)
        .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

      const maxLimit = obj.maxProductsOnHome || 6;
      const homeItems = validItems.slice(0, maxLimit);

      return {
        ...obj,
        totalProducts: validItems.length,
        hasMoreProducts: validItems.length > maxLimit,
        items: homeItems, // Sliced for home page
      };
    });

    res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get special section by slug with ALL products for "View All" page
// @route   GET /api/special-sections/:slug
// @access  Public
const getSpecialSectionBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const now = new Date();

    const section = await SpecialSection.findOne({
      slug: slug.toLowerCase(),
      isActive: true,
      $and: [
        {
          $or: [{ startDate: null }, { startDate: { $lte: now } }],
        },
        {
          $or: [{ endDate: null }, { endDate: { $gte: now } }],
        },
      ],
    }).populate({
      path: 'items.product',
      select: 'title slug brand images basePrice originalPrice discountPercentage isFeatured isActive tags attributes variants category shortDescription',
      populate: { path: 'category', select: 'name slug' },
    });

    if (!section) {
      return res.status(404).json({ success: false, message: 'Special section not found or expired' });
    }

    const obj = section.toObject();
    const validItems = (obj.items || [])
      .filter((item) => item.product && item.product._id && item.product.isActive !== false)
      .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

    res.json({
      success: true,
      data: {
        ...obj,
        items: validItems, // Returns all products
        totalProducts: validItems.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all special sections for Admin panel
// @route   GET /api/special-sections/admin/all
// @access  Private/Admin
const getAllSpecialSections = async (req, res) => {
  try {
    const sections = await SpecialSection.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate('items.product', 'title slug images basePrice originalPrice isActive');

    res.json({
      success: true,
      count: sections.length,
      data: sections,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new special section
// @route   POST /api/special-sections
// @access  Private/Admin
const createSpecialSection = async (req, res) => {
  try {
    const {
      title,
      slug,
      subtitle,
      badgeText,
      maxProductsOnHome,
      items,
      startDate,
      endDate,
      displayOrder,
      isActive,
    } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const sectionSlug = slug ? slugify(slug) : slugify(title);

    const exists = await SpecialSection.findOne({ slug: sectionSlug });
    if (exists) {
      return res.status(400).json({ success: false, message: 'A section with this slug already exists' });
    }

    const section = await SpecialSection.create({
      title,
      slug: sectionSlug,
      subtitle: subtitle || '',
      badgeText: badgeText || "Today's Best Deals",
      maxProductsOnHome: maxProductsOnHome ? Number(maxProductsOnHome) : 6,
      items: Array.isArray(items) ? items : [],
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      data: section,
      message: 'Special section created successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update special section
// @route   PUT /api/special-sections/:id
// @access  Private/Admin
const updateSpecialSection = async (req, res) => {
  try {
    const section = await SpecialSection.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ success: false, message: 'Special section not found' });
    }

    const {
      title,
      slug,
      subtitle,
      badgeText,
      maxProductsOnHome,
      items,
      startDate,
      endDate,
      displayOrder,
      isActive,
    } = req.body;

    if (title !== undefined) section.title = title;
    if (slug !== undefined) section.slug = slugify(slug);
    if (subtitle !== undefined) section.subtitle = subtitle;
    if (badgeText !== undefined) section.badgeText = badgeText;
    if (maxProductsOnHome !== undefined) section.maxProductsOnHome = Number(maxProductsOnHome);
    if (items !== undefined && Array.isArray(items)) section.items = items;
    if (startDate !== undefined) section.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) section.endDate = endDate ? new Date(endDate) : null;
    if (displayOrder !== undefined) section.displayOrder = Number(displayOrder);
    if (isActive !== undefined) section.isActive = Boolean(isActive);

    const updated = await section.save();

    res.json({
      success: true,
      data: updated,
      message: 'Special section updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete special section
// @route   DELETE /api/special-sections/:id
// @access  Private/Admin
const deleteSpecialSection = async (req, res) => {
  try {
    const section = await SpecialSection.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ success: false, message: 'Special section not found' });
    }

    await section.deleteOne();

    res.json({
      success: true,
      message: 'Special section deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getActiveSpecialSections,
  getSpecialSectionBySlug,
  getAllSpecialSections,
  createSpecialSection,
  updateSpecialSection,
  deleteSpecialSection,
};
