const express = require('express');
const router = express.Router();
const {
  getPageBySlug,
  getAllPages,
  updatePage,
} = require('../controllers/pageContentController');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getAllPages);

router.route('/:slug')
  .get(getPageBySlug)
  .put(protectAdmin, updatePage);

module.exports = router;
