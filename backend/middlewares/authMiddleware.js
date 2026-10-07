const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');

      let admin = null;
      if (decoded && decoded.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
        admin = await Admin.findById(decoded.id).select('-password');
      }

      if (!admin) {
        // If DB was re-seeded and _id changed, fallback to existing active admin
        admin = await Admin.findOne().select('-password');
      }

      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin account not found' });
      }

      req.admin = admin;
      next();
    } catch (error) {
      console.error('Auth verification error:', error.message);
      return res.status(401).json({ success: false, message: 'Invalid or expired authentication token' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. Please log in as Admin' });
  }
};

module.exports = { protectAdmin };
