const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const ShoppableVideo = require('./models/ShoppableVideo');
const connectDB = require('./config/db');

dotenv.config();

const SEED_VIDEOS = [
  {
    productSlug: 'autofurnish-7d-luxury-custom-fit-diamond-car-floor-mats',
    title: '7D Luxury Custom Fit Mats Installation & Spill Proof Test',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/c_scale,w_500/elephants.mp4',
    badgeText: 'Bestseller',
    duration: '0:35',
    displayOrder: 1,
  },
  {
    productSlug: 'qubo-smart-2k-ultra-hd-dual-dash-camera-with-night-vision-24h-parking-mode',
    title: 'Qubo 2K Dual Dashcam Crystal Clear Night Road Test',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/c_scale,w_500/dog.mp4',
    badgeText: 'Road Safety',
    duration: '0:42',
    displayOrder: 2,
  },
  {
    productSlug: 'costar-airboost-150-psi-digital-portable-cordless-car-tyre-inflator',
    title: '0 to 35 PSI in 4 Minutes! Digital Tyre Inflator in Action',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/c_scale,w_500/elephants.mp4',
    badgeText: 'Emergency Gear',
    duration: '0:28',
    displayOrder: 3,
  },
  {
    productSlug: 'allextreme-72-led-symphony-rgb-music-sync-interior-atmosphere-lighting-kit',
    title: 'Crazy Symphony Interior RGB Lights with Music Rhythm Sync',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/c_scale,w_500/dog.mp4',
    badgeText: 'Trending Reel',
    duration: '0:20',
    displayOrder: 4,
  },
  {
    productSlug: 'wavex-ultra-foam-ph-neutral-pink-snow-foam-car-wash-shampoo-1l',
    title: 'Super Thick Snow Foam Wash & Ceramic Glass Coating Demo',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/c_scale,w_500/elephants.mp4',
    badgeText: 'Satisfying Wash',
    duration: '0:30',
    displayOrder: 5,
  },
  {
    productSlug: 'auto-pearl-premium-nappa-leatherette-diamond-stitched-car-seat-covers',
    title: 'Luxury Nappa Leatherette Seat Covers Interior Makeover',
    videoUrl: 'https://res.cloudinary.com/demo/video/upload/c_scale,w_500/dog.mp4',
    badgeText: 'Luxury Interior',
    duration: '0:45',
    displayOrder: 6,
  },
];

async function seedVideos() {
  try {
    await connectDB();
    console.log('🔗 Connected to MongoDB.');

    await ShoppableVideo.deleteMany({});
    console.log('🧹 Cleared existing shoppable videos.');

    for (const item of SEED_VIDEOS) {
      const product = await Product.findOne({ slug: item.productSlug }).lean();
      if (!product) {
        console.warn(`⚠️ Product with slug "${item.productSlug}" not found! Skipping.`);
        continue;
      }

      await ShoppableVideo.create({
        title: item.title,
        videoUrl: item.videoUrl,
        thumbnail: product.images?.[0] || '',
        product: product._id,
        badgeText: item.badgeText,
        duration: item.duration,
        displayOrder: item.displayOrder,
        isActive: true,
      });

      console.log(`  ✓ Seeded Video: "${item.title}" attached to "${product.title}"`);
    }

    console.log('🎉 Successfully seeded Shoppable Videos into MongoDB!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding videos:', error);
    process.exit(1);
  }
}

seedVideos();
