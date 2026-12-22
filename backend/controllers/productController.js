const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { AppError } = require('../utils/helpers');

const resolveCategory = async (input) => {
  if (!input) return null;
  if (mongoose.isValidObjectId(input)) return Category.findById(input);

  const value = String(input).trim();
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Category.findOne({
    $or: [{ slug: value.toLowerCase() }, { name: { $regex: `^${escaped}$`, $options: 'i' } }],
  });
};

const isValidImage = (value) => {
  if (!value || typeof value !== 'string') return false;
  const v = value.trim();
  return (
    v.startsWith('/images/') ||
    /^https?:\/\/.+/i.test(v) ||
    /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(v)
  );
};

const SORT_OPTIONS = {
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  'name-asc': { name: 1 },
  newest: { createdAt: -1 },
  featured: { featured: -1, createdAt: -1 },
};

const getProducts = async (req, res) => {
  const {
    search = '',
    category = '',
    status = 'Active',
    inStock = '',
    featured = '',
    bestSeller = '',
    sort = 'featured',
    page = '1',
    limit = '8',
  } = req.query;

  const filter = {};
  if (status && status !== 'all') filter.status = status;

  if (category && category !== 'All') {
    const cat = await resolveCategory(category);
    if (!cat) {
      return res.status(200).json({
        success: true,
        products: [],
        pagination: { total: 0, page: 1, limit: Number(limit) || 8, totalPages: 1 },
      });
    }
    filter.category = cat._id;
  }

  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.featured = true;
  if (bestSeller === 'true') filter.bestSeller = true;

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { cutType: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 8));
  const sortBy = SORT_OPTIONS[sort] || SORT_OPTIONS.featured;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug status')
      .sort(sortBy)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
};

const getProductById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid product ID.');
  }

  const product = await Product.findById(id).populate('category', 'name slug status');
  if (!product) {
    throw new AppError(404, 'Product not found.');
  }

  res.status(200).json({ success: true, product });
};

const createProduct = async (req, res) => {
  const {
    name,
    description,
    category,
    categoryId,
    image,
    price,
    unit,
    stock,
    status,
    origin,
    cutType,
    featured,
    bestSeller,
  } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw new AppError(400, 'Product name must be at least 2 characters.');
  }
  if (!description || typeof description !== 'string' || !description.trim()) {
    throw new AppError(400, 'Product description is required.');
  }

  const parsedPrice = Number(price);
  if (price === undefined || price === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw new AppError(400, 'Price must be a non-negative number.');
  }

  const parsedStock = Number(stock);
  if (
    stock === undefined ||
    stock === '' ||
    Number.isNaN(parsedStock) ||
    parsedStock < 0 ||
    !Number.isInteger(parsedStock)
  ) {
    throw new AppError(400, 'Stock quantity must be a non-negative whole number.');
  }

  const resolvedCategory = await resolveCategory(categoryId || category);
  if (!resolvedCategory) {
    throw new AppError(400, 'Valid category is required.');
  }

  if (!isValidImage(image)) {
    throw new AppError(400, 'Valid product image URL is required.');
  }

  const created = await Product.create({
    name: name.trim(),
    description: description.trim(),
    category: resolvedCategory._id,
    image: image.trim(),
    price: parsedPrice,
    unit: unit ? String(unit).trim() : 'per kg',
    stock: parsedStock,
    status: status === 'Inactive' ? 'Inactive' : 'Active',
    origin: origin ? String(origin).trim() : 'Coastal Catch',
    cutType: cutType ? String(cutType).trim() : 'Freshly Cleaned',
    featured: Boolean(featured),
    bestSeller: Boolean(bestSeller),
  });

  const product = await created.populate('category', 'name slug status');

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product,
  });
};

const updateProduct = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid product ID.');
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError(404, 'Product not found.');
  }

  const {
    name,
    description,
    category,
    categoryId,
    image,
    price,
    unit,
    stock,
    status,
    origin,
    cutType,
    featured,
    bestSeller,
  } = req.body || {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      throw new AppError(400, 'Product name must be at least 2 characters.');
    }
    product.name = name.trim();
  }
  if (description !== undefined) {
    if (typeof description !== 'string' || !description.trim()) {
      throw new AppError(400, 'Product description cannot be empty.');
    }
    product.description = description.trim();
  }
  if (categoryId !== undefined || category !== undefined) {
    const resolvedCategory = await resolveCategory(categoryId || category);
    if (!resolvedCategory) {
      throw new AppError(400, 'Referenced category was not found.');
    }
    product.category = resolvedCategory._id;
  }
  if (image !== undefined) {
    if (!isValidImage(image)) {
      throw new AppError(400, 'Valid product image URL is required.');
    }
    product.image = image.trim();
  }
  if (price !== undefined) {
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      throw new AppError(400, 'Price must be a non-negative number.');
    }
    product.price = parsedPrice;
  }
  if (stock !== undefined) {
    const parsedStock = Number(stock);
    if (Number.isNaN(parsedStock) || parsedStock < 0 || !Number.isInteger(parsedStock)) {
      throw new AppError(400, 'Stock quantity must be a non-negative whole number.');
    }
    product.stock = parsedStock;
  }
  if (unit !== undefined) product.unit = String(unit).trim() || 'per kg';
  if (status !== undefined) {
    if (!['Active', 'Inactive'].includes(status)) {
      throw new AppError(400, 'Status must be Active or Inactive.');
    }
    product.status = status;
  }
  if (origin !== undefined) product.origin = String(origin).trim();
  if (cutType !== undefined) product.cutType = String(cutType).trim();
  if (featured !== undefined) product.featured = Boolean(featured);
  if (bestSeller !== undefined) product.bestSeller = Boolean(bestSeller);

  await product.save();
  const populated = await product.populate('category', 'name slug status');

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product: populated,
  });
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid product ID.');
  }

  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new AppError(404, 'Product not found.');
  }

  res.status(200).json({ success: true, message: 'Product deleted successfully.' });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
