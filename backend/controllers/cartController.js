const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { AppError, calculateTotals } = require('../utils/helpers');

const buildCartResponse = async (cart) => {
  if (!cart) {
    return { items: [], itemCount: 0, subtotal: 0, deliveryFee: 0, total: 0 };
  }

  await cart.populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name' },
  });

  const items = cart.items
    .filter((entry) => entry.product?.status === 'Active')
    .map(({ product: p, quantity }) => ({
      id: p._id.toString(),
      productId: p._id.toString(),
      name: p.name,
      category: p.category?.name || '',
      image: p.image,
      price: p.price,
      unitPrice: p.price,
      unit: p.unit,
      stock: p.stock,
      quantity,
    }));

  const { subtotal, deliveryFee, totalAmount } = calculateTotals(items);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, itemCount, subtotal, deliveryFee, total: totalAmount };
};

const getCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  res.status(200).json({ success: true, ...(await buildCartResponse(cart)) });
};

const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body || {};

  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError(400, 'Valid productId is required.');
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    throw new AppError(400, 'Quantity must be a positive whole number.');
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== 'Active') {
    throw new AppError(404, 'Product is not available.');
  }
  if (product.stock < 1) {
    throw new AppError(400, `${product.name} is out of stock.`);
  }

  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  const existing = cart.items.find((i) => i.product.toString() === product._id.toString());
  const nextQty = existing ? existing.quantity + qty : qty;

  if (nextQty > product.stock) {
    throw new AppError(400, `Only ${product.stock} ${product.unit || 'units'} available.`);
  }

  if (existing) {
    existing.quantity = nextQty;
  } else {
    cart.items.push({ product: product._id, quantity: qty });
  }

  await cart.save();
  res.status(200).json({
    success: true,
    message: 'Item added to cart.',
    ...(await buildCartResponse(cart)),
  });
};

const updateCartItem = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body || {};

  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError(400, 'Invalid productId.');
  }

  const qty = Number(quantity);
  if (Number.isNaN(qty) || !Number.isInteger(qty)) {
    throw new AppError(400, 'Quantity must be a whole number.');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new AppError(404, 'Cart not found.');
  }

  if (qty <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();
    return res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      ...(await buildCartResponse(cart)),
    });
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== 'Active') {
    throw new AppError(404, 'Product is not available.');
  }
  if (qty > product.stock) {
    throw new AppError(400, `Requested quantity (${qty}) exceeds available stock (${product.stock}).`);
  }

  const item = cart.items.find((i) => i.product.toString() === productId);
  if (item) {
    item.quantity = qty;
  } else {
    cart.items.push({ product: product._id, quantity: qty });
  }

  await cart.save();
  return res.status(200).json({
    success: true,
    message: 'Cart updated.',
    ...(await buildCartResponse(cart)),
  });
};

const removeCartItem = async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError(400, 'Invalid productId.');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(200).json({ success: true, ...(await buildCartResponse(null)) });
  }

  cart.items = cart.items.filter((i) => i.product.toString() !== productId);
  await cart.save();

  return res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    ...(await buildCartResponse(cart)),
  });
};

const clearCart = async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
  res.status(200).json({
    success: true,
    message: 'Cart cleared.',
    ...(await buildCartResponse(null)),
  });
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
