const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../utils/helpers');

const protect = async (req, _res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return next(new AppError(401, 'Authentication required. Please log in.'));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new AppError(401, 'Invalid or expired token.'));
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new AppError(401, 'User account not found.'));
  }

  req.user = user;
  return next();
};

const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError(401, 'Authentication required.'));
  }
  if (!roles.includes(req.user.role)) {
    return next(new AppError(403, 'Access denied. Admin permissions required.'));
  }
  return next();
};

const adminOnly = authorizeRoles('Admin');

module.exports = {
  protect,
  authorizeRoles,
  adminOnly,
};
