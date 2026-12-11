const mongoose = require('mongoose');

const uspItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    icon: {
      type: String,
      default: 'truck', // truck, returns, shield, support, offer
      trim: true,
    },
  },
  { _id: false }
);

const pdpBadgeSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      default: 'truck', // truck, shield, returns, sparkles, support, clock
      trim: true,
    },
  },
  { _id: false }
);

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'DeopersIndia',
      trim: true,
    },
    storeLogo: {
      type: String,
      default: '', // Optional logo image URL
    },
    storeFavicon: {
      type: String,
      default: '', // Optional favicon / browser tab icon URL
    },
    storeTagline: {
      type: String,
      default: 'Shop Smart • Live Better',
      trim: true,
    },
    // Top Announcement Bar
    showTopBar: {
      type: Boolean,
      default: true,
    },
    topBarLeft: {
      type: String,
      default: 'Free Shipping on Orders Above ₹499',
      trim: true,
    },
    topBarCenter: {
      type: String,
      default: 'Easy Returns | 7 Days Return Policy',
      trim: true,
    },
    topBarRight: {
      type: String,
      default: '100% Secure Payments',
      trim: true,
    },
    // USP Trust Badges Bar (Max 5 items)
    uspItems: {
      type: [uspItemSchema],
      default: [
        { title: 'Free Shipping', subtitle: 'Above ₹499', icon: 'truck' },
        { title: 'Easy Returns', subtitle: '7 Days', icon: 'returns' },
        { title: 'Secure Payments', subtitle: '100% Safe', icon: 'shield' },
        { title: '24/7 Support', subtitle: "We're Here to Help", icon: 'support' },
        { title: 'Best Offers', subtitle: 'Everyday', icon: 'offer' },
      ],
      validate: [
        function (val) {
          return val.length <= 5;
        },
        'A maximum of 5 USP items are allowed',
      ],
    },
    // PDP Guarantees & Trust Badges (Max 4 items)
    showPdpBadges: {
      type: Boolean,
      default: true,
    },
    pdpBadges: {
      type: [pdpBadgeSchema],
      default: [
        { text: 'Doorstep Delivery Pan India', icon: 'truck' },
        { text: '100% Quality Checked', icon: 'shield' },
        { text: 'Easy Exchange Support', icon: 'returns' },
        { text: 'Direct Wholesale Rates', icon: 'sparkles' },
      ],
      validate: [
        function (val) {
          return val.length <= 4;
        },
        'A maximum of 4 PDP badges are allowed',
      ],
    },
    // Contact & Ordering Channels
    whatsappNumber: {
      type: String,
      default: '919876543210',
      trim: true,
    },
    whatsappDefaultMessage: {
      type: String,
      default: 'Hello! I would like to order this item from your website:',
      trim: true,
    },
    helplinePhone: {
      type: String,
      default: '+919876543210',
      trim: true,
    },
    contactEmail: {
      type: String,
      default: 'support@deopersindia.com',
      trim: true,
    },
    physicalAddress: {
      type: String,
      default: 'Corporate Tower, Cyber Hub, New Delhi, India 110001',
      trim: true,
    },
    footerAbout: {
      type: String,
      default: 'Your one-stop destination for the best products at the best prices. Shop with confidence and enjoy a seamless shopping experience.',
      trim: true,
    },
    socialLinks: {
      facebook: { type: String, default: 'https://facebook.com' },
      instagram: { type: String, default: 'https://instagram.com' },
      youtube: { type: String, default: 'https://youtube.com' },
      twitter: { type: String, default: 'https://x.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
    },
    // Shipping Rules (Admin Controlled)
    shippingMode: {
      type: String,
      enum: ['free', 'flat', 'percentage', 'threshold'],
      default: 'threshold', // free above threshold
    },
    flatShippingRate: {
      type: Number,
      default: 60,
      min: 0,
    },
    percentageShippingRate: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
    },
    freeShippingThreshold: {
      type: Number,
      default: 999,
      min: 0,
    },
    // Order Operations & Policies
    codEnabled: {
      type: Boolean,
      default: true,
    },
    returnWindowDays: {
      type: Number,
      default: 7,
      min: 0,
    },
    // Store Mode
    storeMode: {
      type: String,
      default: 'retail', // Transitioning to full retail self-serve store
    },
    // Global Home Section Festive Icon (Optional — empty by default)
    sectionIcon: {
      type: String,
      default: '',
      trim: true,
    },
    sectionIconColor: {
      type: String,
      default: 'rose',
      trim: true,
    },
    sectionIconOnCategories: {
      type: Boolean,
      default: false,
    },
    // GST & Invoice Configuration (Dynamic Admin Controlled)
    gstNumber: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
    panNumber: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
    storeState: {
      type: String,
      default: 'Delhi',
      trim: true,
    },
    defaultGstRate: {
      type: Number,
      default: 18,
      min: 0,
      max: 28,
    },
    defaultHsnCode: {
      type: String,
      default: '8708',
      trim: true,
    },
    invoicePrefix: {
      type: String,
      default: 'INV',
      trim: true,
      uppercase: true,
    },
    invoiceTerms: {
      type: String,
      default: '1. All product prices are inclusive of applicable GST under Indian GST Law.\n2. Goods once sold can be returned or exchanged within the return window as per store policy.\n3. This is a computer-generated tax invoice and does not require a physical signature.',
      trim: true,
    },
    authorizedSignatory: {
      type: String,
      default: 'Authorized Signatory',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
