const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Extract public_id from a Cloudinary URL
 * Example: https://res.cloudinary.com/dfrg6bg5u/image/upload/v1728212345/ecommerce/products/abc123xyz.webp
 * Returns: ecommerce/products/abc123xyz
 */
const getPublicIdFromUrl = (url) => {
  if (!url || typeof url !== 'string' || !url.includes('cloudinary.com')) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.*?)(?:\.[a-zA-Z0-9]+)?(?:\?.*)?$/);
  return match ? match[1] : null;
};

/**
 * Upload image (Base64 data URL) to Cloudinary
 * Returns the secure WebP URL
 */
const uploadToCloudinary = async (fileData, folder = 'ecommerce/products', resourceType = 'auto') => {
  if (!fileData) return null;
  
  // If already a web URL, return as is
  if (typeof fileData === 'string' && (fileData.startsWith('http://') || fileData.startsWith('https://'))) {
    return fileData;
  }

  const options = {
    folder,
    resource_type: resourceType,
  };
  if (resourceType === 'image') {
    options.format = 'webp';
  }

  let result;
  if (process.env.CLOUDINARY_UPLOAD_PRESET) {
    result = await cloudinary.uploader.unsigned_upload(fileData, process.env.CLOUDINARY_UPLOAD_PRESET, options);
  } else {
    result = await cloudinary.uploader.upload(fileData, options);
  }

  return result.secure_url;
};

/**
 * Delete a single image from Cloudinary by URL or public_id
 */
const deleteFromCloudinary = async (urlOrPublicId) => {
  if (!urlOrPublicId || typeof urlOrPublicId !== 'string') return;
  
  const publicId = urlOrPublicId.startsWith('http')
    ? getPublicIdFromUrl(urlOrPublicId)
    : urlOrPublicId;

  if (!publicId) return;

  try {
    const res = await cloudinary.uploader.destroy(publicId);
    console.log(`[Cloudinary] Deleted image: ${publicId} -> result: ${res?.result}`);
    return res;
  } catch (error) {
    console.error(`[Cloudinary] Error deleting image (${publicId}):`, error.message);
  }
};

/**
 * Delete multiple images from Cloudinary in parallel
 */
const deleteMultipleFromCloudinary = async (urlsOrPublicIds = []) => {
  if (!Array.isArray(urlsOrPublicIds) || urlsOrPublicIds.length === 0) return;
  const promises = urlsOrPublicIds.map((item) => deleteFromCloudinary(item));
  await Promise.allSettled(promises);
};

module.exports = {
  cloudinary,
  getPublicIdFromUrl,
  uploadToCloudinary,
  deleteFromCloudinary,
  deleteMultipleFromCloudinary,
};
