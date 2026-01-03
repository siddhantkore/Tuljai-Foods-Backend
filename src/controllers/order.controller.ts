import { Request, Response, NextFunction } from 'express';
import { Transaction } from 'sequelize';
import sequelize from '../config/db.config';
import Order from '../models/order.model';
import { OrderState } from '../models/enums/orderStates.enum';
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
    const { items, address, deliveryDate, gateway = PaymentGateway.STRIPE } = req.body;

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
      state: deliveryDate ? OrderState.CREATED : OrderState.PAID, // Festival orders need approval
      deliveryDate,
      address,
    }, { transaction: t });

    for (const item of orderItems) {
      await OrderItem.create({
        orderId: order.id,
        ...item,
      }, { transaction: t });
    }

    if (!deliveryDate) {
      // Process payment for non-festival orders
      const paymentResult = await processPayment({
        amount: totalAmount,
        gateway,
        orderId: order.id,
      });

      await Payment.create({
        orderId: order.id,
        amount: totalAmount,
        status: paymentResult.status,
        gateway,
        transactionId: paymentResult.transactionId,
      }, { transaction: t });

      if (paymentResult.success) {
        await order.update({ state: OrderState.CONFIRMED }, { transaction: t });

        // Update stock
        for (const item of orderItems) {
          const product = await Product.findByPk(item.productId, { transaction: t });
          await product!.update({ stock: product!.stock - item.quantity, soldQuantity: product!.soldQuantity + item.quantity }, { transaction: t });
        }
      } else {
        await t.rollback();
        return next(new AppError('Payment failed', 400));
      }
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

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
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
    const orders = await Order.findAll({
      include: [
        { model: OrderItem, include: [Product] },
        Payment,
        { model: require('../models/user.model').default, attributes: ['name', 'email'] },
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