const mongoose = require('mongoose');
const { capitalizeWords, capitalizeFirstLetter } = require('../utils/stringHelper');

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
      set: capitalizeWords,
    },
    email: {
      type: String,
      required: [true, 'Please provide your email address'],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    subject: {
      type: String,
      trim: true,
      default: 'General Inquiry',
      maxlength: [200, 'Subject cannot exceed 200 characters'],
      set: capitalizeFirstLetter,
    },
    message: {
      type: String,
      required: [true, 'Please enter your message'],
      trim: true,
      maxlength: [3000, 'Message cannot exceed 3000 characters'],
    },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'resolved', 'closed'],
      default: 'new',
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    ipAddress: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// High performance compound indexes for fast admin querying & sorting
contactSchema.index({ createdAt: -1, status: 1 });
contactSchema.index({ isRead: 1, createdAt: -1 });
contactSchema.index({
  name: 'text',
  email: 'text',
  phone: 'text',
  subject: 'text',
  message: 'text',
});

// Ensure capitalized name & subject before save
contactSchema.pre('save', function (next) {
  if (this.name) {
    this.name = capitalizeWords(this.name);
  }
  if (this.subject) {
    this.subject = capitalizeFirstLetter(this.subject);
  }
  if (typeof next === 'function') next();
});

module.exports = mongoose.model('Contact', contactSchema);
