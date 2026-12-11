const mongoose = require('mongoose');
const dotenv = require('dotenv');
const PageContent = require('./models/PageContent');
const connectDB = require('./config/db');

dotenv.config();

const DEFAULT_PAGES = [
  {
    slug: 'terms-and-conditions',
    title: 'Terms and Conditions',
    subtitle: 'Standard conditions and customer agreements for DeopersIndia',
    badgeText: 'Legal Agreement',
    content: `1. Order Placement and Acceptance
All orders placed through DeopersIndia are subject to stock availability and address verification. We reserve the right to cancel or decline any order if suspicious activity or stock discrepancies are detected.

2. Pricing and Direct Wholesale Ordering
Prices displayed on the store are in Indian Rupees (INR). All enquiries and wholesale orders are confirmed directly with our sales team via WhatsApp or Helpline Call.

3. Dispatch and Delivery Timelines
Orders are typically packed and dispatched within 24 to 48 business hours. Delivery timelines range from 3 to 7 business days depending on your postal PIN code.

4. Replacement and Exchange Policy
If you receive a defective, damaged, or incorrect product, you must notify our customer care within 7 days of delivery with parcel unpacking photos/videos.

5. Limitation of Liability
DeopersIndia shall not be liable for any indirect or consequential damages arising from the use of products purchased on our platform.`,
    metaDescription: 'Read the terms and conditions for orders, payments, delivery, and exchanges at DeopersIndia.',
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
    metaDescription: 'Learn how DeopersIndia securely handles customer data, contact details, and orders.',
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
    metaDescription: 'Discover the story, mission, and core values behind DeopersIndia e-commerce platform.',
    isActive: true,
  },
];

const seedPages = async () => {
  try {
    await connectDB();
    console.log('🔗 Connected to MongoDB.');

    for (const pageData of DEFAULT_PAGES) {
      await PageContent.findOneAndUpdate(
        { slug: pageData.slug },
        { $set: pageData },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
      );
      console.log(`✅ Seeded / Upserted page: ${pageData.slug} ("${pageData.title}")`);
    }

    console.log('🎉 Pages seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding pages:', error);
    process.exit(1);
  }
};

seedPages();
