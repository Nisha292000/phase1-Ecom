const express = require('express');
const router = express.Router();
const {
  getPublicVideos,
  getAdminVideos,
  createVideo,
  updateVideo,
  deleteVideo,
} = require('../controllers/shoppableVideoController');
const { protectAdmin } = require('../middlewares/authMiddleware');

// Public storefront route
router.get('/', getPublicVideos);

// Protected Admin management routes
router.get('/admin', protectAdmin, getAdminVideos);
router.post('/', protectAdmin, createVideo);
router.put('/:id', protectAdmin, updateVideo);
router.delete('/:id', protectAdmin, deleteVideo);

module.exports = router;
