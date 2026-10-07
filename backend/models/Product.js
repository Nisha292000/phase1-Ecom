const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true, // e.g., "Size", "Color", "Volume", "Weight"
    },
    options: [
      {
        type: String,
        trim: true, // e.g., ["S", "M", "L"] or ["4", "5", "6"] or ["50ml", "100ml"]
      },
    ],
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      trim: true,
      default: '',
    },
    attributes: {
      type: Map,
      of: String, // Dynamic key-value pairs, e.g. { "Size": "M", "Color": "Blue" } or { "Volume": "100ml" }
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      default: 0,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    description: {
      type: String,
      default: '',
    },
    shortDescription: {
      type: String,
      default: '',
    },
    images: [
      {
        type: String,
        required: true,
      },
    ],
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      default: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    // Flexible Attributes Definition (e.g. Size, Color, Volume, etc.)
    attributes: [attributeSchema],

    // Specific Available Combinations (Variants) with individual Price & Stock
    variants: [variantSchema],

    // Color-Specific Image Mapping: { "Red": ["url1", "url2"], "Blue": ["url3"] }
    colorImages: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 1,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 24,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    // Minimum Order Quantity (MOQ)
    minOrderQuantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    // WhatsApp & Call Overrides
    whatsappCustomNumber: {
      type: String,
      default: '',
    },
    allowDirectCall: {
      type: Boolean,
      default: true,
    },
    allowWhatsApp: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for high performance search & filtering
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ isFeatured: 1, isActive: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ title: 'text', description: 'text', brand: 'text' });

// Auto-calculate discount percentage before saving if not explicitly set
productSchema.pre('save', function (next) {
  if (this.originalPrice > this.basePrice) {
    if (!this.discountPercentage) {
      this.discountPercentage = Math.round(
        ((this.originalPrice - this.basePrice) / this.originalPrice) * 100
      );
    }
  } else {
    this.discountPercentage = 0;
  }
});

module.exports = mongoose.model('Product', productSchema);
