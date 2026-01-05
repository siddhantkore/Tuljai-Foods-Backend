import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import sequelize from '../config/db.config';
import Order from '../models/order.model';
import Product from '../models/product.model';
import User from '../models/user.model';
import OrderItem from '../models/orderItem.model';

// @desc    Get sales analytics
// @route   GET /api/analytics/sales
// @access  Private/Admin
export const getSalesAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;
    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate as string), new Date(endDate as string)],
      };
    }

    const totalRevenue = await Order.sum('totalAmount', { where });
    const totalOrders = await Order.count({ where });

    const topSellingProducts = await Product.findAll({
      attributes: {
        include: [[sequelize.fn('SUM', sequelize.col('orderItems.quantity')), 'totalSold']]
      },
      include: [{
        model: OrderItem,
        attributes: [],
        where: {
          createdAt: where.createdAt
        }
      }],
      group: ['Product.id'],
      order: [[sequelize.literal('totalSold'), 'DESC']],
      limit: 5,
    });

    const salesByDay = await Order.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'total'],
      ],
      where,
      group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']],
    });

    res.json({
      success: true,
      data: {
        totalRevenue: totalRevenue || 0,
        totalOrders: totalOrders || 0,
        salesByDay,
        topSellingProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};
