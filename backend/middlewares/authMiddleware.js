const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const MESSAGES = require('../constants/messages');

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable is missing in production!');
  }
  return process.env.JWT_SECRET || 'dev_jwt_secret_key_only_for_local_debugging_3948';
};

/**
 * Protect routes for Admin users
 */
const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());

      let admin = null;
      if (decoded && decoded.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
        admin = await Admin.findById(decoded.id).select('-password');
      }

      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Admin account not found or deactivated',
        });
      }

      req.admin = admin;
      return next();
    } catch (error) {
      console.error('Admin auth verification error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired admin authentication token',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please log in as Admin',
    });
  }
};

/**
 * Optional helper to check if incoming request has verified Admin token
 */
const checkIsAdmin = async (req) => {
  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());
      if (decoded && decoded.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
        const admin = await Admin.findById(decoded.id).select('-password');
        if (admin) return true;
      }
    }
  } catch {
    return false;
  }
  return false;
};

module.exports = {
  getJwtSecret,
  protectAdmin,
  checkIsAdmin,
};
