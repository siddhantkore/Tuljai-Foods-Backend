import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Product from '../models/product.model';
import ProductMedia from '../models/productMedia.model';
import User from '../models/user.model';
import AppError from '../utils/AppError.utils';
import { createProduct as createProductWithMedia, updateProduct as updateProductWithMedia } from './product.controller';

// @desc    Get all products (admin)
// @route   GET /api/admin/products
// @access  Private/Admin
export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, sort, page = 1, limit = 10, search = '' } = req.query;

    const where: any = {};

    if (category) where.category = category;
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const order: any = [];
    if (sort === 'price_asc') order.push(['price', 'ASC']);
    else if (sort === 'price_desc') order.push(['price', 'DESC']);
    else if (sort === 'rating') order.push(['averageRating', 'DESC']);
    else order.push(['createdAt', 'DESC']);

    const offset = (Number(page) - 1) * Number(limit);

    const products = await Product.findAndCountAll({
      where,
      order,
      limit: Number(limit),
      offset,
      include: [{ model: ProductMedia, as: 'media' }, { association: 'category' }],
      distinct: true,
    });

    const mapped = products.rows.map((p: any) => {
      const plain = p.toJSON();
      plain.category = p.category?.name || null;
      return plain;
    });

    res.json({
      success: true,
      data: mapped,
      pagination: {
        total: products.count,
        page: Number(page),
        pages: Math.ceil(products.count / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product (admin)
// @route   POST /api/admin/products
// @access  Private/Admin
export const createProduct = createProductWithMedia;

// @desc    Update a product (admin)
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
export const updateProduct = updateProductWithMedia;

// @desc    Delete a product (admin)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }
    await product.destroy();
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user (admin)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    await user.update(req.body);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    await user.destroy();
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
