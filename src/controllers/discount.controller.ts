import { Request, Response, NextFunction } from 'express';
import Discount from '../models/discount.model';
import AppError from '../utils/AppError.utils';

// @desc    Get all discounts
// @route   GET /api/discounts
// @access  Public
export const getDiscounts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const discounts = await Discount.findAll({ where: { isActive: true } });
    res.json({ success: true, data: discounts });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a discount
// @route   POST /api/discounts
// @access  Private/Admin
export const createDiscount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const discount = await Discount.create(req.body);
    res.status(201).json({ success: true, data: discount });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a discount
// @route   PUT /api/discounts/:id
// @access  Private/Admin
export const updateDiscount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const discount = await Discount.findByPk(req.params.id);
    if (!discount) {
      return next(new AppError('Discount not found', 404));
    }
    await discount.update(req.body);
    res.json({ success: true, data: discount });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a discount
// @route   DELETE /api/discounts/:id
// @access  Private/Admin
export const deleteDiscount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const discount = await Discount.findByPk(req.params.id);
    if (!discount) {
      return next(new AppError('Discount not found', 404));
    }
    await discount.destroy();
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
