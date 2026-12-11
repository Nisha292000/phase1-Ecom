const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Product = require('./models/Product');
const StoreSettings = require('./models/StoreSettings');
const Admin = require('./models/Admin');
const Banner = require('./models/Banner');
const SpecialSection = require('./models/SpecialSection');
const PageContent = require('./models/PageContent');
const connectDB = require('./config/db');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Admin.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await StoreSettings.deleteMany();
    await Banner.deleteMany();
    await SpecialSection.deleteMany();
    await PageContent.deleteMany();

    console.log('🧹 Old data wiped clean.');

    // 1. Create Default Admin Account (Encrypted via bcrypt)
    const admin = await Admin.create({
      name: 'Store Administrator',
      email: 'admin@store.com',
      password: 'Admin@12345', // Automatically hashed by pre('save') hook
    });
    console.log(`✅ Default Admin Seeded: ${admin.email} (Password: Admin@12345)`);

    // 2. Create Store Settings with Shipping Rules
    const settings = await StoreSettings.create({
      storeName: 'DeopersIndia',
      storeLogo: '',
      storeTagline: 'Shop Smart • Live Better',
      showTopBar: true,
      topBarLeft: 'Free Shipping on Orders Above ₹499',
      topBarCenter: 'Easy Returns | 7 Days Return Policy',
      topBarRight: '100% Secure Payments',
      uspItems: [
        { title: 'Free Shipping', subtitle: 'Above ₹499', icon: 'truck' },
        { title: 'Easy Returns', subtitle: '7 Days', icon: 'returns' },
        { title: 'Secure Payments', subtitle: '100% Safe', icon: 'shield' },
        { title: '24/7 Support', subtitle: "We're Here to Help", icon: 'support' },
        { title: 'Best Offers', subtitle: 'Everyday', icon: 'offer' },
      ],
      whatsappNumber: '919876543210',
      whatsappDefaultMessage: 'Hello! I would like to order this item from DeopersIndia:',
      helplinePhone: '+919876543210',
      contactEmail: 'support@deopersindia.com',
      physicalAddress: 'Corporate Tower, Cyber Hub, New Delhi, India 110001',
      footerAbout: 'Your one-stop destination for the best products at the best prices. Shop with confidence and enjoy a seamless shopping experience.',
      socialLinks: {
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
        youtube: 'https://youtube.com',
        twitter: 'https://x.com',
        linkedin: 'https://linkedin.com',
      },
      shippingMode: 'threshold',
      flatShippingRate: 60,
      percentageShippingRate: 5,
      freeShippingThreshold: 999,
      codEnabled: true,
      returnWindowDays: 7,
      storeMode: 'retail',
    });
    console.log('✅ Store Settings with Shipping Rules Seeded');

    // 3. Create Default PageContent Documents (Terms, Privacy Policy, About Us)
    await PageContent.insertMany([
      {
        slug: 'terms-and-conditions',
        title: 'Terms & Conditions',
        subtitle: 'Official purchase and ordering guidelines for DeopersIndia',
        badgeText: 'Transparent Buying Terms',
        content: `1. Acceptance of Terms
By browsing our catalog or placing an order, you agree to be bound by these Terms and Conditions.

2. Product Information & Pricing
We strive to display exact colors, dimensions, and specifications across all product categories. All prices are listed in Indian Rupees (INR) and include applicable taxes.

3. Direct Wholesale Enquiry & Ordering
You can enquire or place wholesale orders directly via our official WhatsApp or Helpline number listed on each product page. Our team confirms availability, bulk pricing, and dispatch timelines directly with you.

4. 7-Day Exchange & Replacement
Items in original, unused condition with all tags intact are eligible for exchange or replacement within 7 business days of delivery.

5. Customer Support
For any questions regarding your orders or these terms, please contact our official helpline or support email.`,
        isActive: true,
      },
      {
        slug: 'privacy-policy',
        title: 'Privacy Policy',
        subtitle: 'How we protect your personal information and orders',
        badgeText: 'Customer Data Protection',
        content: `1. Information We Collect
We collect personal information necessary to process and dispatch your orders, including your full name, delivery address, phone number, and email.

2. How We Use Your Data
Your information is strictly used for order fulfillment, dispatch updates, invoice generation, and customer support communications.

3. Zero Third-Party Selling
We respect your privacy: We never sell, rent, or trade your personal data to third-party marketing companies.

4. Payment & Order Security
We use industry-standard security protocols to keep your account details and order records completely safe.`,
        isActive: true,
      },
      {
        slug: 'about-us',
        title: 'About DeopersIndia',
        subtitle: 'Our journey, mission, and commitment to delivering the best value',
        badgeText: 'Our Story & Mission',
        content: `Welcome to DeopersIndia — your trusted destination for genuine products at unbeatable direct prices.

Our Mission:
Founded with a vision to make quality lifestyle, fashion, electronics, and daily essentials accessible to everyone across India, we connect you directly with top manufacturing sources.

Why Shop With Us:
• 100% Genuine Quality Checked Products
• Pan-India Fast Courier & Transport Dispatch
• Direct WhatsApp & Call Wholesale Support
• Dedicated Customer Support

Thank you for choosing DeopersIndia. Happy shopping!`,
        isActive: true,
      },
    ]);
    console.log('✅ Default Legal & Informational Pages Seeded (Terms, Privacy Policy, About Us)');

    // 3. Create Categories (Matching screenshot icons & names)
    const categories = await Category.insertMany([
      {
        name: 'Mobiles',
        slug: 'mobiles',
        description: 'Smartphones, flagship devices and accessories',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop',
        displayOrder: 1,
      },
      {
        name: 'Laptops',
        slug: 'laptops',
        description: 'Workstations, ultrabooks and gaming laptops',
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&auto=format&fit=crop',
        displayOrder: 2,
      },
      {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Headphones, audio gear, smart watches and gadgets',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop',
        displayOrder: 3,
      },
      {
        name: 'Fashion',
        slug: 'fashion',
        description: 'Trendy clothing, apparel and everyday essentials',
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400&auto=format&fit=crop',
        displayOrder: 4,
      },
      {
        name: 'Home & Kitchen',
        slug: 'home-kitchen',
        description: 'Cookware, air fryers, kitchen appliances and decor',
        image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400&auto=format&fit=crop',
        displayOrder: 5,
      },
      {
        name: 'Beauty & Personal Care',
        slug: 'beauty-personal-care',
        description: 'Skincare, fragrances, cosmetics and grooming',
        image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&auto=format&fit=crop',
        displayOrder: 6,
      },
      {
        name: 'Sports & Fitness',
        slug: 'sports-fitness',
        description: 'Gym equipment, dumbells, activewear and fitness gear',
        image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop',
        displayOrder: 7,
      },
      {
        name: 'Toys & Games',
        slug: 'toys-games',
        description: 'Plush toys, educational games, puzzles and kids fun',
        image: 'https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=400&auto=format&fit=crop',
        displayOrder: 8,
      },
      {
        name: 'Books',
        slug: 'books',
        description: 'Bestselling novels, educational books and non-fiction',
        image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&auto=format&fit=crop',
        displayOrder: 9,
      },
    ]);
    console.log('✅ Categories Seeded');

    const [mobilesCat, laptopsCat, electronicsCat, fashionCat, homeKitchenCat, beautyCat, sportsCat] = categories;

    // 4. Create Products (Matching the screenshot products)
    const productsData = [
      {
        title: 'iPhone 15 (128GB)',
        slug: 'iphone-15-128gb',
        brand: 'Apple',
        category: mobilesCat._id,
        shortDescription: 'Dynamic Island, 48MP Main camera, and USB-C in a durable color-infused glass design.',
        description: 'iPhone 15 brings you Dynamic Island, a 48MP Main camera, and USB-C, all in a durable color-infused glass and aluminum design.',
        images: [
          'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop',
        ],
        basePrice: 59999,
        originalPrice: 79000,
        discountPercentage: 40,
        rating: 4.6,
        isFeatured: true,
        tags: ['trending', 'apple', 'smartphone'],
        attributes: [
          { name: 'Storage', options: ['128GB', '256GB'] },
          { name: 'Color', options: ['Blue', 'Black', 'Pink'] },
        ],
        variants: [
          { sku: 'IP15-128-BLU', attributes: { Storage: '128GB', Color: 'Blue' }, price: 59999, originalPrice: 79000, stock: 20 },
          { sku: 'IP15-128-BLK', attributes: { Storage: '128GB', Color: 'Black' }, price: 59999, originalPrice: 79000, stock: 15 },
        ],
      },
      {
        title: 'HP Laptop 15s',
        slug: 'hp-laptop-15s',
        brand: 'HP',
        category: laptopsCat._id,
        shortDescription: '12th Gen Intel Core i3, 8GB RAM, 512GB SSD, 15.6-inch FHD Micro-Edge Display.',
        description: 'Stay connected and productive with long-lasting battery life and a thin, portable micro-edge bezel design.',
        images: [
          'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop',
        ],
        basePrice: 37499,
        originalPrice: 54000,
        discountPercentage: 32,
        rating: 4.5,
        isFeatured: true,
        tags: ['laptop', 'hp', 'bestseller'],
        attributes: [
          { name: 'RAM', options: ['8GB', '16GB'] },
          { name: 'Storage', options: ['512GB SSD', '1TB SSD'] },
        ],
        variants: [
          { sku: 'HP15S-8-512', attributes: { RAM: '8GB', Storage: '512GB SSD' }, price: 37499, originalPrice: 54000, stock: 10 },
        ],
      },
      {
        title: 'Sony WH-CH720N',
        slug: 'sony-wh-ch720n',
        brand: 'Sony',
        category: electronicsCat._id,
        shortDescription: 'Wireless Noise Canceling Headphones with Lightweight design and 35 Hours Battery.',
        description: 'Enjoy all-day comfort without noise. Sony Integrated Processor V1 brings high quality noise canceling.',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop',
        ],
        basePrice: 7499,
        originalPrice: 14990,
        discountPercentage: 50,
        rating: 4.4,
        isFeatured: true,
        tags: ['sony', 'audio', 'headphones'],
        attributes: [
          { name: 'Color', options: ['Black', 'Blue', 'White'] },
        ],
        variants: [
          { sku: 'SONY-720-BLK', attributes: { Color: 'Black' }, price: 7499, originalPrice: 14990, stock: 25 },
        ],
      },
      {
        title: 'Nike Running Shoes',
        slug: 'nike-running-shoes',
        brand: 'Nike',
        category: fashionCat._id,
        shortDescription: 'Lightweight cushioned athletic sneakers designed for daily training and running.',
        description: 'Experience responsive cushioning and comfortable fit with Nike engineered mesh upper and durable rubber traction.',
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800&auto=format&fit=crop',
        ],
        basePrice: 5199,
        originalPrice: 7999,
        discountPercentage: 35,
        rating: 4.3,
        isFeatured: true,
        tags: ['nike', 'sneakers', 'sports'],
        attributes: [
          { name: 'Size', options: ['7', '8', '9', '10'] },
          { name: 'Color', options: ['Pure White', 'Stealth Black'] },
        ],
        variants: [
          { sku: 'NIKE-RUN-8-WHT', attributes: { Size: '8', Color: 'Pure White' }, price: 5199, originalPrice: 7999, stock: 15 },
          { sku: 'NIKE-RUN-9-WHT', attributes: { Size: '9', Color: 'Pure White' }, price: 5199, originalPrice: 7999, stock: 12 },
        ],
      },
      {
        title: 'Fire-Boltt Smart Watch',
        slug: 'fire-boltt-smart-watch',
        brand: 'Fire-Boltt',
        category: electronicsCat._id,
        shortDescription: '1.78 AMOLED Display, Bluetooth Calling, 120+ Sports Modes and Health Suite.',
        description: 'Stay active and connected. Real-time SpO2, heart rate monitoring, and crystal clear Bluetooth voice calling.',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop',
        ],
        basePrice: 2499,
        originalPrice: 4499,
        discountPercentage: 45,
        rating: 4.3,
        isFeatured: true,
        tags: ['smartwatch', 'fitness', 'gadgets'],
        attributes: [
          { name: 'Strap Color', options: ['Midnight Black', 'Navy Blue'] },
        ],
        variants: [
          { sku: 'FB-WATCH-BLK', attributes: { 'Strap Color': 'Midnight Black' }, price: 2499, originalPrice: 4499, stock: 30 },
        ],
      },
      {
        title: 'Philips Air Fryer',
        slug: 'philips-air-fryer',
        brand: 'Philips',
        category: homeKitchenCat._id,
        shortDescription: 'Rapid Air Technology, 4.1L Capacity, Touchscreen with 7 Presets for healthy cooking.',
        description: 'Fry with up to 90% less fat. Rapid Air technology circulates hot air to cook deliciously crispy and tender food.',
        images: [
          'https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop',
        ],
        basePrice: 7999,
        originalPrice: 12999,
        discountPercentage: 38,
        rating: 4.5,
        isFeatured: true,
        tags: ['kitchen', 'appliances', 'healthy'],
        attributes: [
          { name: 'Capacity', options: ['4.1 Litre', '6.2 Litre'] },
        ],
        variants: [
          { sku: 'PHIL-AF-4L', attributes: { Capacity: '4.1 Litre' }, price: 7999, originalPrice: 12999, stock: 18 },
        ],
      },
      // Additional products so "View All" has more products beyond the 6 on home
      {
        title: 'Royal Oud Intense Eau De Parfum',
        slug: 'royal-oud-intense-edp',
        brand: 'Fragrance Royale',
        category: beautyCat._id,
        shortDescription: 'Exotic blend of Cambodian agarwood, amber, spicy cardamom, and smoked vanilla.',
        description: 'Handcrafted premium fragrance with 25% oil concentration providing up to 14 hours of projection.',
        images: [
          'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&auto=format&fit=crop',
        ],
        basePrice: 1999,
        originalPrice: 3499,
        isFeatured: true,
        tags: ['perfume', 'luxury'],
        attributes: [
          { name: 'Volume', options: ['50ml', '100ml'] },
        ],
        variants: [
          { sku: 'OUD-50ML', attributes: { Volume: '50ml' }, price: 1999, originalPrice: 3499, stock: 25 },
        ],
      },
      {
        title: 'Cast Iron Kettlebell Set (12kg)',
        slug: 'cast-iron-kettlebell-12kg',
        brand: 'PowerFit',
        category: sportsCat._id,
        shortDescription: 'Solid cast iron kettlebell with wide grip handle for home gym workouts.',
        description: 'Engineered for full body explosive workouts, swings, cleans, and deadlifts.',
        images: [
          'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop',
        ],
        basePrice: 1899,
        originalPrice: 2999,
        isFeatured: true,
        tags: ['fitness', 'gym'],
        attributes: [
          { name: 'Weight', options: ['8kg', '12kg', '16kg'] },
        ],
        variants: [
          { sku: 'KB-12KG', attributes: { Weight: '12kg' }, price: 1899, originalPrice: 2999, stock: 15 },
        ],
      },
    ];

    const createdProducts = [];
    for (const p of productsData) {
      const prod = await Product.create(p);
      createdProducts.push(prod);
    }
    console.log(`✅ ${createdProducts.length} Products Seeded`);

    // 5. Seed Banners (Pure Creative Images - Top Slider, Middle 50-50, Bottom 60-40)
    // Note: Pure images without HTML overlays, as strictly requested by user!
    const banners = await Banner.insertMany([
      // Top Banners (Slider)
      {
        title: 'Diwali Special Offer - Biggest Festive Sale Up to 70% Off',
        image: '/banners/banner-diwali-hero.png',
        location: 'top',
        redirectUrl: '/section/todays-best-deals',
        displayOrder: 1,
        isActive: true,
      },
      {
        title: 'Grand Electronics Fest - Best Deals on Laptops & Gadgets',
        image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1600&auto=format&fit=crop&q=80',
        location: 'top',
        redirectUrl: '/products',
        displayOrder: 2,
        isActive: true,
      },
      // Middle Banners (Layout matching reference image: 1 large left, 2 stacked right)
      {
        title: 'Smart Choices Better Living - Premium Products | Unbeatable Prices',
        image: '/banners/banner-smart-choices.png',
        location: 'middle',
        redirectUrl: '/products',
        displayOrder: 1,
        isActive: true,
      },
      {
        title: 'Fashion Sale - Trendy Styles | Up to 50% Off',
        image: '/banners/banner-fashion-sale.png',
        location: 'middle',
        redirectUrl: '/products?category=fashion',
        displayOrder: 2,
        isActive: true,
      },
      {
        title: 'Home Essentials - Make Your Home Beautiful',
        image: '/banners/banner-home-essentials.png',
        location: 'middle',
        redirectUrl: '/products?category=home-kitchen',
        displayOrder: 3,
        isActive: true,
      },
      // Bottom Banners (col-span-8 & col-span-4 split matching reference image)
      {
        title: 'Electronics Fest - Latest Gadgets | Best Prices',
        image: '/banners/banner-electronics-fest.png',
        location: 'bottom',
        redirectUrl: '/products?category=electronics',
        displayOrder: 1,
        isActive: true,
      },
      {
        title: 'Super Saver Flash Deals - Limited Time Only',
        image: '/banners/banner-flash-deals.png',
        location: 'bottom',
        redirectUrl: '/section/todays-best-deals',
        displayOrder: 2,
        isActive: true,
      },
    ]);
    console.log(`✅ ${banners.length} Banners Seeded`);

    // 6. Seed Special Section: "Today's Best Deals" with maxProductsOnHome: 6 and explicit sequence
    const dealsSection = await SpecialSection.create({
      title: "Today's Best Deals",
      slug: 'todays-best-deals',
      subtitle: 'Grab our most popular deals with instant direct ordering',
      badgeText: "Today's Best Deals",
      maxProductsOnHome: 6,
      items: [
        { product: createdProducts[0]._id, sequence: 1 }, // iPhone 15
        { product: createdProducts[1]._id, sequence: 2 }, // HP Laptop
        { product: createdProducts[2]._id, sequence: 3 }, // Sony Headphones
        { product: createdProducts[3]._id, sequence: 4 }, // Nike Shoes
        { product: createdProducts[4]._id, sequence: 5 }, // Fire-Boltt Smart Watch
        { product: createdProducts[5]._id, sequence: 6 }, // Philips Air Fryer
        { product: createdProducts[6]._id, sequence: 7 }, // Royal Oud EDP (Will show on View All!)
        { product: createdProducts[7]._id, sequence: 8 }, // Kettlebell (Will show on View All!)
      ],
      displayOrder: 1,
      isActive: true,
    });
    console.log(`✅ Special Section Seeded: ${dealsSection.title} (Max on Home: ${dealsSection.maxProductsOnHome}, Total Items: ${dealsSection.items.length})`);

    console.log('\n🎉 ALL PHASE 1 SEED DATA POPULATED SUCCESSFULLY!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder Error:', error);
    process.exit(1);
  }
};

seedData();
