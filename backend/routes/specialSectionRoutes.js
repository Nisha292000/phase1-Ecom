const express = require('express');
const router = express.Router();
const {
  getActiveSpecialSections,
  getSpecialSectionBySlug,
  getAllSpecialSections,
  createSpecialSection,
  updateSpecialSection,
  deleteSpecialSection,
} = require('../controllers/specialSectionController');
const { protectAdmin } = require('../middlewares/authMiddleware');

// Public storefront routes
router.get('/', getActiveSpecialSections);
router.get('/:slug', getSpecialSectionBySlug);

// Protected Admin management routes
router.get('/admin/all', protectAdmin, getAllSpecialSections);
router.post('/', protectAdmin, createSpecialSection);
router.put('/:id', protectAdmin, updateSpecialSection);
router.delete('/:id', protectAdmin, deleteSpecialSection);

module.exports = router;
