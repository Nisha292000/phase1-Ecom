const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
  validateCart,
  generateSku,
} = require('../controllers/productController');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getProducts)
  .post(protectAdmin, createProduct);

router.route('/featured')
  .get(getFeaturedProducts);

router.route('/validate-cart')
  .post(validateCart);

router.route('/generate-sku')
  .post(protectAdmin, generateSku);

router.route('/:slug')
  .get(getProductBySlug);

router.route('/:id')
  .put(protectAdmin, updateProduct)
  .delete(protectAdmin, deleteProduct);

router.route('/:id/restore')
  .put(protectAdmin, restoreProduct);

module.exports = router;
