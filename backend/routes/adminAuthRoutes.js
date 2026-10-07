const express = require('express');
const router = express.Router();
const {
  loginAdmin,
  getAdminProfile,
  updateAdminPassword,
} = require('../controllers/adminAuthController');
const { protectAdmin } = require('../middlewares/authMiddleware');

router.post('/login', loginAdmin);
router.get('/profile', protectAdmin, getAdminProfile);
router.put('/update-password', protectAdmin, updateAdminPassword);

module.exports = router;
