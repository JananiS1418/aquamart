const jwt = require('jsonwebtoken');

class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables');
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const FREE_DELIVERY_MIN = 1500;
const DELIVERY_CHARGE = 60;

const calculateTotals = (items) => {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
    0
  );
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_CHARGE;

  return {
    subtotal,
    deliveryFee,
    totalAmount: subtotal + deliveryFee,
  };
};

const createOrderRef = () => {
  const year = new Date().getFullYear();
  const num = Math.floor(100000 + Math.random() * 900000);
  return `AQM-${year}-${num}`;
};

module.exports = {
  AppError,
  generateToken,
  calculateTotals,
  createOrderRef,
  FREE_DELIVERY_MIN,
  DELIVERY_CHARGE,
};
