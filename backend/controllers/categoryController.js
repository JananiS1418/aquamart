const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { AppError } = require('../utils/helpers');

const getCategories = async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { status: 'Active' };

  const [categories, counts] = await Promise.all([
    Category.find(filter).sort({ name: 1 }),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  const result = categories.map((cat) => ({
    ...cat.toJSON(),
    productCount: countMap.get(cat._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    count: result.length,
    categories: result,
  });
};

const getCategoryById = async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id.toLowerCase() };

  const category = await Category.findOne(query);
  if (!category) {
    throw new AppError(404, 'Category not found.');
  }

  res.status(200).json({ success: true, category });
};

const createCategory = async (req, res) => {
  const { name, description, image, status } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw new AppError(400, 'Category name must be at least 2 characters.');
  }

  const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existing = await Category.findOne({ name: { $regex: `^${escaped}$`, $options: 'i' } });
  if (existing) {
    throw new AppError(409, 'A category with this name already exists.');
  }

  const category = await Category.create({
    name: name.trim(),
    description: description ? String(description).trim() : '',
    image: image ? String(image).trim() : '/images/pomfret.jpg',
    status: status === 'Inactive' ? 'Inactive' : 'Active',
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
};

const updateCategory = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid category ID.');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError(404, 'Category not found.');
  }

  const { name, description, image, status } = req.body || {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      throw new AppError(400, 'Category name must be at least 2 characters.');
    }
    category.name = name.trim();
  }
  if (description !== undefined) category.description = String(description).trim();
  if (image !== undefined) category.image = String(image).trim();
  if (status !== undefined) {
    if (!['Active', 'Inactive'].includes(status)) {
      throw new AppError(400, 'Status must be Active or Inactive.');
    }
    category.status = status;
  }

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid category ID.');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError(404, 'Category not found.');
  }

  const linkedCount = await Product.countDocuments({ category: category._id });
  if (linkedCount > 0) {
    throw new AppError(
      400,
      `Cannot delete "${category.name}" because ${linkedCount} product(s) still reference it.`
    );
  }

  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted successfully.' });
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
