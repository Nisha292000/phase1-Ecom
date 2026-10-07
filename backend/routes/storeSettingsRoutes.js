const express = require('express');
const router = express.Router();
const {
  getStoreSettings,
  updateStoreSettings,
} = require('../controllers/storeSettingsController');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getStoreSettings)
  .put(protectAdmin, updateStoreSettings);

module.exports = router;
