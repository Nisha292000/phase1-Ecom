const express = require('express');
const router = express.Router();
const {
  submitContactForm,
  getContactInquiries,
  getContactInquiryById,
  updateContactStatus,
  deleteContactInquiry,
} = require('../controllers/contactController');
const { protectAdmin } = require('../middlewares/authMiddleware');

// Public route to submit inquiries from storefront
router.post('/', submitContactForm);

// Protected Admin management routes
router.get('/', protectAdmin, getContactInquiries);
router.get('/:id', protectAdmin, getContactInquiryById);
router.patch('/:id', protectAdmin, updateContactStatus);
router.delete('/:id', protectAdmin, deleteContactInquiry);

module.exports = router;
