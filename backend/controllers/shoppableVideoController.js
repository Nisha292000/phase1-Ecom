const ShoppableVideo = require('../models/ShoppableVideo');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/responseHelper');

// @desc    Get active shoppable videos for storefront carousel
// @route   GET /api/videos
// @access  Public
const getPublicVideos = async (req, res) => {
  try {
    const videos = await ShoppableVideo.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate({
        path: 'product',
        select: 'title slug images basePrice originalPrice discountPercentage rating reviewsCount stock variants defaultColor colorPriority colorImages isActive isDeleted',
      })
      .lean();

    // Filter out any videos whose attached product was deleted or is inactive
    const validVideos = videos.filter((v) => v.product && v.product.isActive !== false && !v.product.isDeleted);

    return sendSuccess(res, { data: validVideos, message: 'Shoppable videos retrieved successfully' });
  } catch (error) {
    console.error('getPublicVideos Error:', error);
    return sendError(res, { message: error.message || 'Failed to fetch videos', statusCode: 500 });
  }
};

// @desc    Get all shoppable videos for admin panel
// @route   GET /api/videos/admin
// @access  Private/Admin
const getAdminVideos = async (req, res) => {
  try {
    const videos = await ShoppableVideo.find({})
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate('product', 'title slug images basePrice originalPrice stock')
      .lean();

    return sendSuccess(res, { data: videos, message: 'Admin videos retrieved successfully' });
  } catch (error) {
    console.error('getAdminVideos Error:', error);
    return sendError(res, { message: error.message || 'Failed to fetch admin videos', statusCode: 500 });
  }
};

// @desc    Create a new shoppable video
// @route   POST /api/videos
// @access  Private/Admin
const createVideo = async (req, res) => {
  try {
    const { title, videoUrl, thumbnail, product, badgeText, duration, displayOrder, isActive } = req.body;

    if (!title || !title.trim()) {
      return sendError(res, { message: 'Video title is required', statusCode: 400 });
    }
    if (!videoUrl || !videoUrl.trim()) {
      return sendError(res, { message: 'Video URL is required', statusCode: 400 });
    }
    if (!product) {
      return sendError(res, { message: 'Attached product is required', statusCode: 400 });
    }

    const prodDoc = await Product.findById(product).lean();
    if (!prodDoc) {
      return sendError(res, { message: 'Attached product does not exist in catalog', statusCode: 404 });
    }

    const video = await ShoppableVideo.create({
      title: title.trim(),
      videoUrl: videoUrl.trim(),
      thumbnail: thumbnail ? thumbnail.trim() : (prodDoc.images?.[0] || ''),
      product,
      badgeText: badgeText ? badgeText.trim() : 'Featured',
      duration: duration ? duration.trim() : '0:30',
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive !== false,
    });

    const populated = await ShoppableVideo.findById(video._id).populate('product', 'title slug images basePrice originalPrice');

    return sendSuccess(res, { data: populated, message: 'Shoppable video created successfully', statusCode: 201 });
  } catch (error) {
    console.error('createVideo Error:', error);
    return sendError(res, { message: error.message || 'Failed to create video', statusCode: 500 });
  }
};

// @desc    Update a shoppable video
// @route   PUT /api/videos/:id
// @access  Private/Admin
const updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, videoUrl, thumbnail, product, badgeText, duration, displayOrder, isActive } = req.body;

    const video = await ShoppableVideo.findById(id);
    if (!video) {
      return sendError(res, { message: 'Shoppable video not found', statusCode: 404 });
    }

    if (title !== undefined) video.title = title.trim();
    if (videoUrl !== undefined) video.videoUrl = videoUrl.trim();
    if (thumbnail !== undefined) video.thumbnail = thumbnail.trim();
    if (badgeText !== undefined) video.badgeText = badgeText.trim();
    if (duration !== undefined) video.duration = duration.trim();
    if (displayOrder !== undefined) video.displayOrder = Number(displayOrder) || 0;
    if (isActive !== undefined) video.isActive = Boolean(isActive);

    if (product) {
      const prodDoc = await Product.findById(product).lean();
      if (!prodDoc) {
        return sendError(res, { message: 'Attached product does not exist', statusCode: 404 });
      }
      video.product = product;
    }

    await video.save();

    const populated = await ShoppableVideo.findById(video._id).populate('product', 'title slug images basePrice originalPrice');

    return sendSuccess(res, { data: populated, message: 'Shoppable video updated successfully' });
  } catch (error) {
    console.error('updateVideo Error:', error);
    return sendError(res, { message: error.message || 'Failed to update video', statusCode: 500 });
  }
};

// @desc    Delete a shoppable video
// @route   DELETE /api/videos/:id
// @access  Private/Admin
const deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const video = await ShoppableVideo.findByIdAndDelete(id);
    if (!video) {
      return sendError(res, { message: 'Shoppable video not found', statusCode: 404 });
    }

    return sendSuccess(res, { data: { id }, message: 'Shoppable video deleted successfully' });
  } catch (error) {
    console.error('deleteVideo Error:', error);
    return sendError(res, { message: error.message || 'Failed to delete video', statusCode: 500 });
  }
};

module.exports = {
  getPublicVideos,
  getAdminVideos,
  createVideo,
  updateVideo,
  deleteVideo,
};
