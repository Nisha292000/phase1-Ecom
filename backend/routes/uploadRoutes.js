const express = require('express');
const router = express.Router();
const { uploadToCloudinary, deleteFromCloudinary, deleteMultipleFromCloudinary } = require('../utils/cloudinary');
const { protectAdmin } = require('../middlewares/authMiddleware');

// @desc    Upload image(s) to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protectAdmin, async (req, res) => {
  try {
    const { image, images, video, folder = 'ecommerce/products', resourceType = 'auto' } = req.body;

    const fileToUpload = video || image;
    if (fileToUpload) {
      const url = await uploadToCloudinary(fileToUpload, folder, resourceType);
      return res.json({ success: true, url });
    }

    if (Array.isArray(images) && images.length > 0) {
      const uploadPromises = images.map((img) => uploadToCloudinary(img, folder, 'image'));
      const urls = await Promise.all(uploadPromises);
      return res.json({ success: true, urls: urls.filter(Boolean) });
    }

    return res.status(400).json({ success: false, message: 'No file data provided for upload' });
  } catch (error) {
    console.error('Upload Error:', error);
    let errorMessage = error.message || 'Image upload failed';
    if (error.http_code === 403 || error.message?.includes('403')) {
      errorMessage = 'Cloudinary 403 Error: API Key me image upload (create) permission nahi hai. Cloudinary Dashboard me jakar Master API Key copy karein ya is API Key ko "Full Access" / "Create" permission dein.';
    }
    res.status(error.http_code === 403 ? 403 : 500).json({ success: false, message: errorMessage });
  }
});

// @desc    Delete image(s) from Cloudinary
// @route   POST /api/upload/delete
// @access  Private/Admin
router.post('/delete', protectAdmin, async (req, res) => {
  try {
    const { url, urls, publicId, publicIds } = req.body;

    if (url) {
      await deleteFromCloudinary(url);
    } else if (publicId) {
      await deleteFromCloudinary(publicId);
    } else if (Array.isArray(urls) && urls.length > 0) {
      await deleteMultipleFromCloudinary(urls);
    } else if (Array.isArray(publicIds) && publicIds.length > 0) {
      await deleteMultipleFromCloudinary(publicIds);
    }

    res.json({ success: true, message: 'Image(s) removed from Cloudinary' });
  } catch (error) {
    console.error('Cloudinary Delete Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Image deletion failed' });
  }
});

module.exports = router;
