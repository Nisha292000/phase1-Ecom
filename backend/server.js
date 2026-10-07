const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const configuredOrigins = process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(',').map((o) => o.trim())
      : ['http://localhost:3000'];
    if (
      configuredOrigins.includes('*') ||
      configuredOrigins.includes(origin) ||
      origin.endsWith('.vercel.app') ||
      origin.startsWith('http://localhost')
    ) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
}));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'E-commerce API Server is up and running!',
    timestamp: new Date().toISOString(),
  });
});

// Route Handlers
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const storeSettingsRoutes = require('./routes/storeSettingsRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const specialSectionRoutes = require('./routes/specialSectionRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

// Mount API routes
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/settings', storeSettingsRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/special-sections', specialSectionRoutes);
app.use('/api/upload', uploadRoutes);

// Central Error Handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
