const mongoose = require('mongoose');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Cart = require('../models/Cart');
const { AppError } = require('../utils/helpers');
const { getRazorpay, verifySignature } = require('../utils/razorpay');
const { deductStockSafely } = require('./orderController');

const finalizePaidOrder = async ({
  order,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature = '',
  method = 'Razorpay',
}) => {
  const existingPayment = await Payment.findOne({ razorpayPaymentId, status: 'Paid' });

  if (order.paymentStatus === 'Paid' || existingPayment) {
    const payment = existingPayment || (await Payment.findOne({ order: order._id, status: 'Paid' }));
    return { order, payment, idempotent: true };
  }

  if (!order.stockDeducted) {
    await deductStockSafely(order.items);
    order.stockDeducted = true;
  }

  order.paymentStatus = 'Paid';
  if (order.orderStatus === 'Pending') order.orderStatus = 'Confirmed';
  order.paymentRef = razorpayPaymentId;
  if (razorpayOrderId) order.razorpayOrderId = razorpayOrderId;
  await order.save();

  const payment = await Payment.findOneAndUpdate(
    { razorpayPaymentId },
    {
      $set: {
        paymentRef: razorpayPaymentId,
        order: order._id,
        orderRef: order.orderRef,
        user: order.user,
        customerName: order.customerName,
        razorpayOrderId: razorpayOrderId || order.razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        method,
        amount: order.totalAmount,
        currency: 'INR',
        status: 'Paid',
        failureReason: '',
        paidAt: new Date(),
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  await Cart.findOneAndUpdate({ user: order.user }, { $set: { items: [] } });

  return { order, payment, idempotent: false };
};

const createPaymentOrder = async (req, res) => {
  const { orderId } = req.body || {};
  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError(400, 'Valid orderId is required.');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found.');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'Admin') {
    throw new AppError(403, 'Access denied for this order.');
  }
  if (order.paymentStatus === 'Paid') {
    throw new AppError(409, 'This order has already been paid.');
  }
  if (order.orderStatus === 'Cancelled') {
    throw new AppError(400, 'Cannot initiate payment for a cancelled order.');
  }

  const razorpay = getRazorpay();
  if (!razorpay) {
    throw new AppError(503, 'Razorpay test keys are not configured on the server.');
  }

  const rzpOrder = await razorpay.orders.create({
    amount: Math.round(order.totalAmount * 100),
    currency: 'INR',
    receipt: order.orderRef,
    notes: { orderId: order._id.toString(), orderRef: order.orderRef },
  });

  order.razorpayOrderId = rzpOrder.id;
  await order.save();

  res.status(200).json({
    success: true,
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrder: {
      id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      receipt: rzpOrder.receipt,
    },
    order: {
      id: order._id.toString(),
      orderRef: order.orderRef,
      totalAmount: order.totalAmount,
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
    },
  });
};

const verifyPayment = async (req, res) => {
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body || {};

  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError(400, 'Valid orderId is required.');
  }
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new AppError(400, 'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found.');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'Admin') {
    throw new AppError(403, 'Access denied for this order.');
  }
  if (order.razorpayOrderId && order.razorpayOrderId !== razorpay_order_id) {
    throw new AppError(400, 'Razorpay order ID mismatch.');
  }

  const valid = verifySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!valid) {
    throw new AppError(400, 'Payment signature verification failed.');
  }

  const result = await finalizePaidOrder({
    order,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  res.status(200).json({
    success: true,
    idempotent: result.idempotent,
    message: result.idempotent ? 'Payment was already verified.' : 'Payment verified and order confirmed.',
    order: result.order,
    payment: result.payment,
  });
};

const handlePaymentFailure = async (req, res) => {
  const {
    orderId,
    razorpay_order_id = '',
    razorpay_payment_id = '',
    reason = 'Payment cancelled or failed',
    outcome = 'Failed',
  } = req.body || {};

  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError(400, 'Valid orderId is required.');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found.');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'Admin') {
    throw new AppError(403, 'Access denied for this order.');
  }

  if (order.paymentStatus === 'Paid') {
    return res.status(200).json({
      success: true,
      idempotent: true,
      message: 'Order is already paid; failure ignored.',
      order,
    });
  }

  order.paymentStatus = 'Failed';
  await order.save();

  const payment = await Payment.create({
    paymentRef: razorpay_payment_id || `PAY-FAIL-${order.orderRef}-${Date.now()}`,
    order: order._id,
    orderRef: order.orderRef,
    user: order.user,
    customerName: order.customerName,
    razorpayOrderId: razorpay_order_id || order.razorpayOrderId,
    ...(razorpay_payment_id ? { razorpayPaymentId: razorpay_payment_id } : {}),
    method: 'Razorpay',
    amount: order.totalAmount,
    currency: 'INR',
    status: 'Failed',
    failureReason: `${outcome}: ${reason}`,
  });

  return res.status(200).json({
    success: true,
    message: 'Payment failure recorded.',
    order,
    payment,
  });
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
  handlePaymentFailure,
  finalizePaidOrder,
};
