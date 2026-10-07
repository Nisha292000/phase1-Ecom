const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getProducts)
  .post(protectAdmin, createProduct);

router.route('/featured')
  .get(getFeaturedProducts);

router.route('/:slug')
  .get(getProductBySlug);

router.route('/:id')
  .put(protectAdmin, updateProduct)
  .delete(protectAdmin, deleteProduct);

module.exports = router;
