const StoreSettings = require('../models/StoreSettings');
const { deleteFromCloudinary } = require('../utils/cloudinary');

// @desc    Get store configuration settings
// @route   GET /api/settings
// @access  Public
const getStoreSettings = async (req, res) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({
        storeName: 'Elite Store',
        storeTagline: 'Direct Wholesaler & Premium Collections',
        storeMode: 'whatsapp',
        whatsappNumber: '919876543210',
        helplinePhone: '+919876543210',
        contactEmail: 'contact@elitestore.com',
      });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update store settings (Admin)
// @route   PUT /api/settings
// @access  Private/Admin
const updateStoreSettings = async (req, res) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = new StoreSettings(req.body);
    } else {
      // Check if storeLogo changed
      if (req.body.storeLogo !== undefined && settings.storeLogo && settings.storeLogo !== req.body.storeLogo) {
        deleteFromCloudinary(settings.storeLogo).catch((err) =>
          console.error('[Cloudinary] Error deleting old storeLogo:', err.message)
        );
      }
      // Check if storeFavicon changed
      if (req.body.storeFavicon !== undefined && settings.storeFavicon && settings.storeFavicon !== req.body.storeFavicon) {
        deleteFromCloudinary(settings.storeFavicon).catch((err) =>
          console.error('[Cloudinary] Error deleting old storeFavicon:', err.message)
        );
      }

      Object.assign(settings, req.body);
    }
    await settings.save();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getStoreSettings,
  updateStoreSettings,
};
