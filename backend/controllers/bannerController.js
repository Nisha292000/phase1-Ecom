const Banner = require('../models/Banner');
const { deleteFromCloudinary } = require('../utils/cloudinary');
const cache = require('../utils/cache');

// @desc    Get active date-valid banners for public storefront
// @route   GET /api/banners
// @access  Public
const getActiveBanners = async (req, res) => {
  try {
    const { location } = req.query;
    const cacheKey = `banners_active_${location || 'all'}`;
    const cachedBanners = cache.get(cacheKey);
    if (cachedBanners) {
      return res.json(cachedBanners);
    }

    const now = new Date();

    const query = {
      isActive: true,
      $and: [
        {
          $or: [{ startDate: null }, { startDate: { $lte: now } }],
        },
        {
          $or: [{ endDate: null }, { endDate: { $gte: now } }],
        },
      ],
    };

    if (location && ['top', 'middle', 'bottom', 'spotlight', 'spotlight-1', 'spotlight-2', 'mobile-hero'].includes(location)) {
      query.location = location;
    }

    const banners = await Banner.find(query).sort({ displayOrder: 1, createdAt: -1 });

    const responsePayload = {
      success: true,
      count: banners.length,
      data: banners,
    };

    cache.set(cacheKey, responsePayload, 300);
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all banners for admin panel (including scheduled/inactive)
// @route   GET /api/banners/admin
// @access  Private/Admin
const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({ location: 1, displayOrder: 1, createdAt: -1 });
    res.json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new banner
// @route   POST /api/banners
// @access  Private/Admin
const createBanner = async (req, res) => {
  try {
    const { title, image, location, redirectUrl, startDate, endDate, displayOrder, isActive } = req.body;

    if (!image) {
      return res.status(400).json({ success: false, message: 'Banner image is required' });
    }

    const banner = await Banner.create({
      title: title || '',
      image,
      location: location || 'top',
      redirectUrl: redirectUrl || '/products',
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    // Instantly invalidate banners cache so UI updates immediately
    cache.clearPrefix('banners_');

    res.status(201).json({
      success: true,
      data: banner,
      message: 'Banner created successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update banner
// @route   PUT /api/banners/:id
// @access  Private/Admin
const updateBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    const oldImage = banner.image;
    const { title, image, location, redirectUrl, startDate, endDate, displayOrder, isActive } = req.body;

    if (title !== undefined) banner.title = title;
    if (image !== undefined) banner.image = image;
    if (location !== undefined) banner.location = location;
    if (redirectUrl !== undefined) banner.redirectUrl = redirectUrl;
    if (startDate !== undefined) banner.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) banner.endDate = endDate ? new Date(endDate) : null;
    if (displayOrder !== undefined) banner.displayOrder = Number(displayOrder);
    if (isActive !== undefined) banner.isActive = Boolean(isActive);

    const updated = await banner.save();

    // Instantly invalidate banners cache so UI updates immediately
    cache.clearPrefix('banners_');

    // If banner image was changed and old image exists, delete old image from Cloudinary
    if (image !== undefined && oldImage && oldImage !== image) {
      deleteFromCloudinary(oldImage).catch((err) =>
        console.error('[Cloudinary] Error deleting old banner image on update:', err.message)
      );
    }

    res.json({
      success: true,
      data: updated,
      message: 'Banner updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete banner
// @route   DELETE /api/banners/:id
// @access  Private/Admin
const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    const oldImage = banner.image;
    await banner.deleteOne();

    // Instantly invalidate banners cache
    cache.clearPrefix('banners_');

    if (oldImage) {
      deleteFromCloudinary(oldImage).catch((err) =>
        console.error('[Cloudinary] Error deleting banner image on delete:', err.message)
      );
    }

    res.json({
      success: true,
      message: 'Banner deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
