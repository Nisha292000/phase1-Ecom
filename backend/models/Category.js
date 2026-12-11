const mongoose = require('mongoose');
const { capitalizeWords } = require('../utils/stringHelper');

const subcategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      set: capitalizeWords,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  { _id: true }
);

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      set: capitalizeWords,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    subcategories: {
      type: [subcategorySchema],
      default: [],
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

// Indexing for faster lookups
categorySchema.index({ slug: 1, isActive: 1 });

// Ensure proper title case capitalization before saving
categorySchema.pre('save', function (next) {
  if (this.name) {
    this.name = capitalizeWords(this.name);
  }
  if (Array.isArray(this.subcategories)) {
    this.subcategories.forEach((sub) => {
      if (sub && sub.name) {
        sub.name = capitalizeWords(sub.name);
      }
    });
  }
  if (typeof next === 'function') next();
});

module.exports = mongoose.model('Category', categorySchema);
