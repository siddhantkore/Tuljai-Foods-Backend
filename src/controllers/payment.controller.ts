import { Request, Response, NextFunction } from 'express';
import Payment from '../models/payment.model';
import Order from '../models/order.model';
import User from '../models/user.model';

// @desc    Get all payments (Admin)
// @route   GET /api/payments/admin
// @access  Admin
export const getAllPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await Payment.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      include: [
        {
          model: Order,
          include: [
            {
              model: User,
              attributes: ['name', 'email'],
            },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
      distinct: true,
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
