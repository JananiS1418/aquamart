const User = require('../models/User');
const { AppError, generateToken } = require('../utils/helpers');

const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw new AppError(400, 'Full name must be at least 2 characters.');
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new AppError(400, 'Please provide a valid email address.');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    throw new AppError(400, 'Password must be at least 6 characters.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new AppError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'Customer',
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    token: generateToken(user),
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    throw new AppError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    token: generateToken(user),
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

const logout = async (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe,
};
