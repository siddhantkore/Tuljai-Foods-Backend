import { Request, Response, NextFunction } from 'express';
import Category from '../models/category.model';
import AppError from '../utils/AppError.utils';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await Category.findAll({
      include: [{ model: Category, as: 'children' }],
      where: { parentId: null }, // Only fetch top-level categories
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, description, parentId } = req.body;
    const category = await Category.create({ name, description, parentId });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }
    await category.update(req.body);
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }
    await category.destroy();
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
