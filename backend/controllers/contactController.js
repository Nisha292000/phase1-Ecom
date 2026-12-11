const Contact = require('../models/Contact');
const { capitalizeWords, capitalizeFirstLetter } = require('../utils/stringHelper');

/**
 * @desc    Submit a new contact inquiry (Public / End-user)
 * @route   POST /api/contact
 * @access  Public
 */
const submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Basic Validations
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your full name' });
    }

    if (!email || !String(email).trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your email address' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email).trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'Please write a message before submitting' });
    }

    // Capture metadata for security & context
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      '';
    const userAgent = req.headers['user-agent'] || '';

    const newContact = await Contact.create({
      name: capitalizeWords(name),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : '',
      subject: subject && String(subject).trim() ? capitalizeFirstLetter(subject) : 'General Inquiry',
      message: String(message).trim(),
      status: 'new',
      isRead: false,
      ipAddress,
      userAgent,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received. Our team will get back to you shortly.',
      data: {
        id: newContact._id,
        name: newContact.name,
        email: newContact.email,
        createdAt: newContact.createdAt,
      },
    });
  } catch (error) {
    console.error('Error submitting contact inquiry:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit contact inquiry. Please try again.',
    });
  }
};

/**
 * @desc    Get all contact inquiries with pagination & stats (Admin)
 * @route   GET /api/contact
 * @access  Private/Admin
 */
const getContactInquiries = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      isRead,
      q,
    } = req.query;

    const query = {};

    // Filter by status (new, in_progress, resolved, closed)
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by read / unread
    if (isRead !== undefined && isRead !== '') {
      query.isRead = isRead === 'true';
    }

    // Search query across name, email, phone, subject, message
    if (q && typeof q === 'string' && q.trim()) {
      const sanitizedQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: sanitizedQ, $options: 'i' } },
        { email: { $regex: sanitizedQ, $options: 'i' } },
        { phone: { $regex: sanitizedQ, $options: 'i' } },
        { subject: { $regex: sanitizedQ, $options: 'i' } },
        { message: { $regex: sanitizedQ, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [inquiries, total, unreadCount, newCount, inProgressCount, resolvedCount, closedCount] =
      await Promise.all([
        Contact.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
        Contact.countDocuments(query),
        Contact.countDocuments({ isRead: false }),
        Contact.countDocuments({ status: 'new' }),
        Contact.countDocuments({ status: 'in_progress' }),
        Contact.countDocuments({ status: 'resolved' }),
        Contact.countDocuments({ status: 'closed' }),
      ]);

    res.json({
      success: true,
      count: inquiries.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      stats: {
        total,
        unread: unreadCount,
        newCount,
        inProgressCount,
        resolvedCount,
        closedCount,
      },
      data: inquiries,
    });
  } catch (error) {
    console.error('Error fetching contact inquiries:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to retrieve inquiries' });
  }
};

/**
 * @desc    Get single contact inquiry by ID (Admin, marks as read)
 * @route   GET /api/contact/:id
 * @access  Private/Admin
 */
const getContactInquiryById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    if (!contact.isRead) {
      contact.isRead = true;
      await contact.save();
    }

    res.json({ success: true, data: contact });
  } catch (error) {
    console.error('Error fetching contact inquiry:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to retrieve inquiry' });
  }
};

/**
 * @desc    Update contact inquiry status or admin notes (Admin)
 * @route   PATCH /api/contact/:id
 * @access  Private/Admin
 */
const updateContactStatus = async (req, res) => {
  try {
    const { status, adminNotes, isRead } = req.body;

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    if (status && ['new', 'in_progress', 'resolved', 'closed'].includes(status)) {
      contact.status = status;
    }

    if (adminNotes !== undefined) {
      contact.adminNotes = String(adminNotes || '').trim();
    }

    if (isRead !== undefined) {
      contact.isRead = Boolean(isRead);
    }

    await contact.save();

    res.json({
      success: true,
      message: 'Inquiry status updated successfully',
      data: contact,
    });
  } catch (error) {
    console.error('Error updating contact inquiry:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to update inquiry' });
  }
};

/**
 * @desc    Delete contact inquiry (Admin)
 * @route   DELETE /api/contact/:id
 * @access  Private/Admin
 */
const deleteContactInquiry = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    await Contact.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Contact inquiry deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact inquiry:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to delete inquiry' });
  }
};

module.exports = {
  submitContactForm,
  getContactInquiries,
  getContactInquiryById,
  updateContactStatus,
  deleteContactInquiry,
};
