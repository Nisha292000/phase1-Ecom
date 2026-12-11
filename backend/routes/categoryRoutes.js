const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  reorderCategories,
  addSubcategory,
  removeSubcategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getCategories)
  .post(protectAdmin, createCategory);

router.put('/reorder', protectAdmin, reorderCategories);

router.route('/:id/subcategories')
  .post(protectAdmin, addSubcategory);

router.route('/:id/subcategories/:subSlug')
  .delete(protectAdmin, removeSubcategory);

router.route('/:slug')
  .get(getCategoryBySlug);

router.route('/:id')
  .put(protectAdmin, updateCategory)
  .delete(protectAdmin, deleteCategory);

module.exports = router;
