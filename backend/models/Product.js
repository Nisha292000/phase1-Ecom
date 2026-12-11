const mongoose = require('mongoose');
const { capitalizeWords, capitalizeFirstLetter } = require('../utils/stringHelper');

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
      uppercase: true,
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
      set: capitalizeFirstLetter,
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
      set: capitalizeWords,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    subcategory: {
      type: String,
      trim: true,
      default: '',
      index: true,
      set: capitalizeWords,
    },
    hsnCode: {
      type: String,
      trim: true,
      default: '',
    },
    gstRate: {
      type: Number,
      default: 18,
      min: 0,
      max: 28,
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
    pricingMode: {
      type: String,
      enum: ['flat', 'percent'],
      default: 'flat',
    },
    // Top-level Inventory for non-variant products (or default base inventory)
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Dynamic Custom Specifications (key-value pairs, universal across all industries)
    specifications: [
      {
        key: {
          type: String,
          trim: true,
          default: '',
        },
        value: {
          type: String,
          trim: true,
          default: '',
        },
      },
    ],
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

    // Priority / Default Color & Ordering for color variants
    defaultColor: {
      type: String,
      trim: true,
      default: '',
    },
    colorPriority: [
      {
        type: String,
        trim: true,
      },
    ],

    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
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
productSchema.index({ category: 1, isActive: 1, isDeleted: 1 });
productSchema.index({ isFeatured: 1, isActive: 1, isDeleted: 1 });
productSchema.index({ isDeleted: 1, isActive: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ title: 'text', description: 'text', brand: 'text' });
productSchema.index(
  { sku: 1 },
  { unique: true, partialFilterExpression: { sku: { $type: 'string', $gt: '' } } }
);
productSchema.index({ 'variants.sku': 1 });

// Auto-calculate discount percentage, normalize title/brand capitalization, and sync color priority before saving
productSchema.pre('save', function (next) {
  if (this.title) {
    this.title = capitalizeFirstLetter(this.title);
  }
  if (this.brand) {
    this.brand = capitalizeWords(this.brand);
  }
  if (this.subcategory) {
    this.subcategory = capitalizeWords(this.subcategory);
  }

  if (this.originalPrice > this.basePrice) {
    this.discountPercentage = Math.round(
      ((this.originalPrice - this.basePrice) / this.originalPrice) * 100
    );
  } else {
    this.discountPercentage = 0;
  }

  // Auto-sync defaultColor and colorPriority with attributes if Color attribute exists
  const colorAttr = Array.isArray(this.attributes)
    ? this.attributes.find(
        (a) => a && a.name && (a.name.toLowerCase() === 'color' || a.name.toLowerCase() === 'colour')
      )
    : null;

  if (colorAttr && Array.isArray(colorAttr.options) && colorAttr.options.length > 0) {
    const cleanOptions = colorAttr.options.map((o) => String(o || '').trim()).filter(Boolean);

    if (Array.isArray(this.colorPriority) && this.colorPriority.length > 0) {
      const validPriorities = this.colorPriority
        .map((c) => String(c || '').trim())
        .filter((c) => cleanOptions.includes(c));
      const remaining = cleanOptions.filter((c) => !validPriorities.includes(c));
      this.colorPriority = [...validPriorities, ...remaining];
    } else {
      this.colorPriority = [...cleanOptions];
    }

    if (!this.defaultColor || !cleanOptions.includes(this.defaultColor)) {
      this.defaultColor = this.colorPriority[0] || cleanOptions[0] || '';
    }
  } else {
    if (!this.defaultColor) this.defaultColor = '';
    if (!this.colorPriority) this.colorPriority = [];
  }

  if (typeof next === 'function') next();
});

module.exports = mongoose.model('Product', productSchema);
