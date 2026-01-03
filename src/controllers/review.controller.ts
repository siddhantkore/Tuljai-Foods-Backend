import { Request, Response, NextFunction } from 'express';
import Review from '../models/review.model';
import Order from '../models/order.model';
import OrderItem from '../models/orderItem.model';
import Product from '../models/product.model';
import AppError from '../utils/AppError.utils';
import { Transaction } from 'sequelize';
import sequelize from '../config/db.config';

interface AuthRequest extends Request {
  user?: any;
}

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const t = await sequelize.transaction();

  try {
    const { orderId, productId, rating, comment } = req.body;

    // Check if order exists and belongs to user
    const order = await Order.findOne({
      where: { id: orderId, userId: req.user.id },
      transaction: t,
    });
    if (!order) {
      await t.rollback();
      return next(new AppError('Order not found', 404));
    }

    // Check if order is delivered
    if (order.state !== 'DELIVERED') {
      await t.rollback();
      return next(new AppError('Can only review delivered orders', 400));
    }

    // Check if product is in order
    const orderItem = await OrderItem.findOne({
      where: { orderId, productId },
      transaction: t,
    });
    if (!orderItem) {
      await t.rollback();
      return next(new AppError('Product not in order', 400));
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      where: { userId: req.user.id, productId, orderId },
      transaction: t,
    });
    if (existingReview) {
      await t.rollback();
      return next(new AppError('Review already exists', 400));
    }

    const review = await Review.create({
      userId: req.user.id,
      productId,
      orderId,
      rating,
      comment,
    }, { transaction: t });

    // Update product rating
    const product = await Product.findByPk(productId, { transaction: t });
    if (product) {
      const reviews = await Review.findAll({ where: { productId }, transaction: t });
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = totalRating / reviews.length;
      await product.update({
        averageRating,
        reviewCount: reviews.length,
      }, { transaction: t });
    }

    await t.commit();

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// @desc    Get product reviews
// @route   GET /api/reviews/:productId
// @access  Public
export const getProductReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await Review.findAll({
      where: { productId: req.params.productId },
      include: [{ model: require('../models/user.model').default, attributes: ['name'] }],
    });

    res.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};