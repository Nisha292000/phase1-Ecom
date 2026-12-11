const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      required: [true, 'Banner image URL is required'],
      trim: true,
    },
    location: {
      type: String,
      enum: ['top', 'middle', 'bottom', 'spotlight', 'spotlight-1', 'spotlight-2', 'mobile-hero'],
      default: 'top',
      required: true,
    },
    redirectUrl: {
      type: String,
      default: '/products',
      trim: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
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

// High performance index for active date-filtered queries
bannerSchema.index({ location: 1, isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('Banner', bannerSchema);
