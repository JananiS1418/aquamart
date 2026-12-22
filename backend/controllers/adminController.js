const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Payment = require('../models/Payment');
const { AppError } = require('../utils/helpers');
const { ORDER_STATUSES } = require('../models/Order');
const { deductStockSafely, restoreStockSafely } = require('./orderController');

const getDashboardStats = async (_req, res) => {
  const [
    totalOrders,
    totalProducts,
    activeCategories,
    revenueAgg,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    Category.countDocuments({ status: 'Active' }),
    Order.aggregate([
      { $match: { paymentStatus: 'Paid', orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5),
    Product.find({ stock: { $lte: 10 } }).populate('category', 'name').sort({ stock: 1 }).limit(8),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalOrders,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      totalProducts,
      activeCategories,
    },
    recentOrders,
    lowStockProducts,
  });
};

const getAllOrders = async (req, res) => {
  const { status = 'All', page = '1', limit = '20' } = req.query;
  const filter = status && status !== 'All' ? { orderStatus: status } : {};

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
};

const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { orderStatus } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid order ID.');
  }
  if (!ORDER_STATUSES.includes(orderStatus)) {
    throw new AppError(400, `Invalid orderStatus. Allowed: ${ORDER_STATUSES.join(', ')}.`);
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new AppError(404, 'Order not found.');
  }

  const prevStatus = order.orderStatus;

  if (orderStatus === 'Cancelled' && prevStatus !== 'Cancelled' && order.stockDeducted) {
    await restoreStockSafely(order.items);
    order.stockDeducted = false;
  } else if (prevStatus === 'Cancelled' && orderStatus !== 'Cancelled' && !order.stockDeducted) {
    await deductStockSafely(order.items);
    order.stockDeducted = true;
  }

  order.orderStatus = orderStatus;
  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${orderStatus}.`,
    order,
  });
};

const getAllPayments = async (req, res) => {
  const { status = 'All' } = req.query;
  const filter = status && status !== 'All' ? { status } : {};

  const [payments, summaryAgg] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }),
    Payment.aggregate([
      { $group: { _id: '$status', totalAmount: { $sum: '$amount' } } },
    ]),
  ]);

  const summary = { paidTotal: 0, pendingTotal: 0, failedTotal: 0 };
  for (const row of summaryAgg) {
    if (row._id === 'Paid') summary.paidTotal = row.totalAmount;
    if (row._id === 'Pending') summary.pendingTotal = row.totalAmount;
    if (row._id === 'Failed') summary.failedTotal = row.totalAmount;
  }

  res.status(200).json({
    success: true,
    count: payments.length,
    summary,
    payments,
  });
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllPayments,
};
