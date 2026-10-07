const mongoose = require('mongoose');

const specialSectionItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    sequence: {
      type: Number,
      default: 1,
    },
  },
  { _id: false }
);

const specialSectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Section title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    badgeText: {
      type: String,
      default: "Today's Best Deals",
      trim: true,
    },
    maxProductsOnHome: {
      type: Number,
      default: 6,
      min: 1,
      max: 50,
    },
    items: [specialSectionItemSchema],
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

// Index for query optimization
specialSectionSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('SpecialSection', specialSectionSchema);
