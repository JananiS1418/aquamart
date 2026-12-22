const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const { AppError, calculateTotals, createOrderRef } = require('../utils/helpers');

const deductStockSafely = async (items) => {
  const deducted = [];
  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, status: 'Active', stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { returnDocument: 'after' }
      );
      if (!updated) {
        throw new AppError(400, `Insufficient stock for "${item.name}".`);
      }
      deducted.push({ product: item.product, quantity: item.quantity });
    }
  } catch (err) {
    for (const entry of deducted) {
      await Product.updateOne({ _id: entry.product }, { $inc: { stock: entry.quantity } });
    }
    throw err;
  }
};

const restoreStockSafely = async (items) => {
  for (const item of items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
};

const createOrder = async (req, res) => {
  const {
    customerName,
    email,
    phone,
    address,
    paymentMethod = 'Razorpay',
    items: requestedItems,
  } = req.body || {};

  if (!customerName || typeof customerName !== 'string' || customerName.trim().length < 2) {
    throw new AppError(400, 'Customer name is required.');
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new AppError(400, 'Valid customer email is required.');
  }
  if (!phone || typeof phone !== 'string' || phone.replace(/\D/g, '').length < 10) {
    throw new AppError(400, 'Valid 10-digit phone number is required.');
  }
  if (!address || typeof address !== 'string' || address.trim().length < 8) {
    throw new AppError(400, 'Complete delivery address is required.');
  }
  if (!['Razorpay', 'Cash on Delivery'].includes(paymentMethod)) {
    throw new AppError(400, 'Invalid payment method.');
  }

  let rawItems = Array.isArray(requestedItems) ? requestedItems : null;
  if (!rawItems?.length) {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart?.items.length) {
      throw new AppError(400, 'Cannot place an order with an empty cart.');
    }
    rawItems = cart.items.map((i) => ({ productId: i.product.toString(), quantity: i.quantity }));
  }

  const mergedQuantities = new Map();
  for (const entry of rawItems) {
    const pid = entry.productId || entry.product || entry.id;
    if (!mongoose.isValidObjectId(pid)) {
      throw new AppError(400, 'Invalid product ID in order items.');
    }
    const qty = Number(entry.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new AppError(400, 'Item quantity must be a positive whole number.');
    }
    const key = pid.toString();
    mergedQuantities.set(key, (mergedQuantities.get(key) || 0) + qty);
  }

  const dbProducts = await Product.find({ _id: { $in: [...mergedQuantities.keys()] } });
  const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

  const snapshotItems = [];
  for (const [pid, qty] of mergedQuantities.entries()) {
    const product = productMap.get(pid);
    if (!product || product.status !== 'Active') {
      throw new AppError(404, 'One or more products are unavailable.');
    }
    if (product.stock < qty) {
      throw new AppError(400, `Insufficient stock for "${product.name}". Available: ${product.stock}.`);
    }

    snapshotItems.push({
      product: product._id,
      name: product.name,
      unitPrice: product.price,
      unit: product.unit || 'per kg',
      quantity: qty,
      image: product.image,
    });
  }

  const { subtotal, deliveryFee, totalAmount } = calculateTotals(snapshotItems);
  const isCOD = paymentMethod === 'Cash on Delivery';

  if (isCOD) {
    await deductStockSafely(snapshotItems);
  }

  let order;
  try {
    order = await Order.create({
      orderRef: createOrderRef(),
      user: req.user._id,
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      items: snapshotItems,
      subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod,
      paymentStatus: 'Pending',
      orderStatus: isCOD ? 'Confirmed' : 'Pending',
      stockDeducted: isCOD,
    });
  } catch (err) {
    if (isCOD) await restoreStockSafely(snapshotItems);
    throw err;
  }

  if (isCOD) {
    const codRef = `PAY-COD-${Date.now()}`;
    await Payment.create({
      paymentRef: codRef,
      order: order._id,
      orderRef: order.orderRef,
      user: req.user._id,
      customerName: order.customerName,
      method: 'Cash on Delivery',
      amount: order.totalAmount,
      status: 'Pending',
    });
    order.paymentRef = codRef;
    await order.save();
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
  }

  res.status(201).json({
    success: true,
    message: 'Order created successfully.',
    order,
  });
};

const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, orders });
};

const getOrderById = async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { orderRef: id };

  const order = await Order.findOne(query);
  if (!order) {
    throw new AppError(404, 'Order not found.');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'Admin') {
    throw new AppError(403, 'Access denied. You can only view your own orders.');
  }

  res.status(200).json({ success: true, order });
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  deductStockSafely,
  restoreStockSafely,
};
