import { Request, Response, NextFunction } from 'express';
import { Transaction } from 'sequelize';
import sequelize from '../config/db.config';
import Order from '../models/order.model';
import { OrderState } from '../models/enums/orderStates.enum';
import { ApprovalStatus } from '../models/order.model';
import OrderItem from '../models/orderItem.model';
import Product from '../models/product.model';
import Payment, { PaymentStatus, PaymentGateway } from '../models/payment.model';
import { processPayment } from '../services/payment.service';
import AppError from '../utils/AppError.utils';

interface AuthRequest extends Request {
  user?: any;
}

// @desc    Create order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const t = await sequelize.transaction();

  try {
    const { items, address, gateway = PaymentGateway.STRIPE } = req.body;

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId, { transaction: t });
      if (!product || !product.isActive || product.stock < item.quantity) {
        await t.rollback();
        return next(new AppError('Product not available', 400));
      }

      const priceAtTime = product.price;
      totalAmount += priceAtTime * item.quantity;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        priceAtTime,
      });
    }

    const order = await Order.create({
      userId: req.user.id,
      totalAmount,
      state: OrderState.PAID,
      address,
    }, { transaction: t });

    for (const item of orderItems) {
      await OrderItem.create({
        orderId: order.id,
        ...item,
      }, { transaction: t });
    }

    // Process payment
    const paymentResult = await processPayment({
      amount: totalAmount,
      gateway,
      orderId: order.id,
    });

    await t.commit();

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// @desc    Create festival order
// @route   POST /api/orders/festival
// @access  Private
export const createFestivalOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const t = await sequelize.transaction();

  try {
    const { items, address, deliveryDate, occasion } = req.body;

    if (!deliveryDate || !occasion) {
      return next(new AppError('Delivery date and occasion are required for festival orders', 400));
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId, { transaction: t });
      if (!product || !product.isActive || product.stock < item.quantity) {
        await t.rollback();
        return next(new AppError('Product not available', 400));
      }

      const priceAtTime = product.price;
      totalAmount += priceAtTime * item.quantity;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        priceAtTime,
      });
    }

    const order = await Order.create({
      userId: req.user.id,
      totalAmount,
      state: OrderState.CREATED,
      occasion,
      approvalStatus: ApprovalStatus.PENDING,
    }, { transaction: t });

    for (const item of orderItems) {
      await OrderItem.create({ orderId: order.id, ...item }, { transaction: t });
    }

    await t.commit();

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

export const getOrders = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
        { model: OrderItem, include: [Product] },
        Payment,
      ],
    });

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin
// @access  Admin
export const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, isFestivalOrder } = req.query;

    const where: any = {};
    if (isFestivalOrder === 'true') {
      where.isFestivalOrder = true;
    } else if (isFestivalOrder === 'false') {
      where.isFestivalOrder = false;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await Order.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      include: [
        { model: OrderItem, include: [Product] },
        Payment,
        { model: require('../models/user.model').default, attributes: ['name', 'email'] },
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

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { state } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    await order.update({ state });
    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update festival order approval (Admin)
// @route   PUT /api/orders/:id/approval
// @access  Admin
export const updateFestivalOrderApproval = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);

    if (!order || !order.isFestivalOrder) {
      return next(new AppError('Festival order not found', 404));
    }

    if (![ApprovalStatus.APPROVED, ApprovalStatus.REJECTED].includes(status)) {
      return next(new AppError('Invalid approval status', 400));
    }

    await order.update({ approvalStatus: status });

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};