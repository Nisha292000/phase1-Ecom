const mongoose = require('mongoose');

const pageContentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, 'Page slug is required'],
      unique: true,
      trim: true,
      lowercase: true, // e.g., 'terms-and-conditions', 'privacy-policy', 'about-us'
    },
    title: {
      type: String,
      required: [true, 'Page title is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    badgeText: {
      type: String,
      default: '',
      trim: true,
    },
    // By default empty - populated only from DB / Admin Panel as per requirements
    content: {
      type: String,
      default: '',
    },
    metaDescription: {
      type: String,
      default: '',
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

pageContentSchema.index({ slug: 1, isActive: 1 });

module.exports = mongoose.model('PageContent', pageContentSchema);
