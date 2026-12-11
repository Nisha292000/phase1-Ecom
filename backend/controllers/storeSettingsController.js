const StoreSettings = require('../models/StoreSettings');
const { deleteFromCloudinary } = require('../utils/cloudinary');
const cache = require('../utils/cache');

// @desc    Get store configuration settings
// @route   GET /api/settings
// @access  Public
const getStoreSettings = async (req, res) => {
  try {
    const cacheKey = 'settings_store';
    const cachedSettings = cache.get(cacheKey);
    if (cachedSettings) {
      return res.json(cachedSettings);
    }

    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({
        storeName: 'DeopersIndia',
        storeTagline: 'Shop Smart • Live Better',
        storeMode: 'retail',
        whatsappNumber: '919876543210',
        helplinePhone: '+919876543210',
        contactEmail: 'support@deopersindia.com',
        shippingMode: 'threshold',
        flatShippingRate: 60,
        percentageShippingRate: 5,
        freeShippingThreshold: 999,
        codEnabled: true,
        returnWindowDays: 7,
      });
    }

    const responsePayload = { success: true, data: settings };
    cache.set(cacheKey, responsePayload, 600);
    res.json(responsePayload);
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
      // Check if global festive sectionIcon changed from a Cloudinary asset
      if (
        req.body.sectionIcon !== undefined &&
        settings.sectionIcon &&
        settings.sectionIcon.includes('cloudinary.com') &&
        settings.sectionIcon !== req.body.sectionIcon
      ) {
        deleteFromCloudinary(settings.sectionIcon).catch((err) =>
          console.error('[Cloudinary] Error deleting old sectionIcon:', err.message)
        );
      }

      // Sanitize numeric and policy fields
      const updateData = { ...req.body };
      if (updateData.flatShippingRate !== undefined) updateData.flatShippingRate = Math.max(0, Number(updateData.flatShippingRate) || 0);
      if (updateData.percentageShippingRate !== undefined) updateData.percentageShippingRate = Math.max(0, Math.min(100, Number(updateData.percentageShippingRate) || 0));
      if (updateData.freeShippingThreshold !== undefined) updateData.freeShippingThreshold = Math.max(0, Number(updateData.freeShippingThreshold) || 0);
      if (updateData.returnWindowDays !== undefined) updateData.returnWindowDays = Math.max(0, Number(updateData.returnWindowDays) || 0);
      if (updateData.codEnabled !== undefined) updateData.codEnabled = Boolean(updateData.codEnabled);
      if (updateData.sectionIcon !== undefined) {
        updateData.sectionIcon = typeof updateData.sectionIcon === 'string' ? updateData.sectionIcon.trim() : '';
      }
      if (updateData.sectionIconColor !== undefined) {
        updateData.sectionIconColor =
          typeof updateData.sectionIconColor === 'string' && updateData.sectionIconColor.trim()
            ? updateData.sectionIconColor.trim()
            : 'rose';
      }
      if (updateData.sectionIconOnCategories !== undefined) {
        updateData.sectionIconOnCategories = Boolean(updateData.sectionIconOnCategories);
      }
      if (updateData.gstNumber !== undefined) updateData.gstNumber = String(updateData.gstNumber || '').trim().toUpperCase();
      if (updateData.panNumber !== undefined) updateData.panNumber = String(updateData.panNumber || '').trim().toUpperCase();
      if (updateData.storeState !== undefined) updateData.storeState = String(updateData.storeState || '').trim();
      if (updateData.defaultGstRate !== undefined) updateData.defaultGstRate = Math.max(0, Math.min(28, Number(updateData.defaultGstRate) || 18));
      if (updateData.defaultHsnCode !== undefined) updateData.defaultHsnCode = String(updateData.defaultHsnCode || '').trim();
      if (updateData.invoicePrefix !== undefined) updateData.invoicePrefix = String(updateData.invoicePrefix || 'INV').trim().toUpperCase();
      if (updateData.invoiceTerms !== undefined) updateData.invoiceTerms = String(updateData.invoiceTerms || '').trim();
      if (updateData.authorizedSignatory !== undefined) updateData.authorizedSignatory = String(updateData.authorizedSignatory || '').trim();

      Object.assign(settings, updateData);
    }
    await settings.save();

    // Instantly invalidate settings cache so UI reflects updates immediately
    cache.clearPrefix('settings_');

    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getStoreSettings,
  updateStoreSettings,
};
