const express = require('express');
const router = express.Router();
const {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} = require('../controllers/bannerController');
const { protectAdmin } = require('../middlewares/authMiddleware');

// Public storefront route
router.get('/', getActiveBanners);

// Protected Admin management routes
router.get('/admin', protectAdmin, getAllBanners);
router.post('/', protectAdmin, createBanner);
router.put('/:id', protectAdmin, updateBanner);
router.delete('/:id', protectAdmin, deleteBanner);

module.exports = router;
