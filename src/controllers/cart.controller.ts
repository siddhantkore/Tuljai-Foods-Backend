import { Request, Response, NextFunction } from 'express';
import Cart from '../models/cart.model';
import CartItem from '../models/cartItem.model';
import Product from '../models/product.model';
import AppError from '../utils/AppError.utils';

interface AuthRequest extends Request {
  user?: any;
}

// GET /api/cart
export const getCart = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) return next(new AppError('Not authorized', 401));

    const [cart] = await Cart.findOrCreate({ where: { userId } });

    const items = await CartItem.findAll({ where: { cartId: cart.id }, include: [{ model: Product }] });

    res.json({ success: true, data: items.map((it: any) => ({ id: it.id, productId: it.productId, quantity: it.quantity, product: it.product })) });
  } catch (err) {
    next(err);
  }
};

// POST /api/cart/merge
export const mergeCart = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) return next(new AppError('Not authorized', 401));

    const items = req.body.items;
    if (!Array.isArray(items)) return next(new AppError('Invalid items payload', 400));

    const [cart] = await Cart.findOrCreate({ where: { userId } });

    for (const item of items) {
      const productId = Number(item.id || item.productId);
      const quantity = Number(item.quantity) || 1;
      if (!productId) continue;

      const existing = await CartItem.findOne({ where: { cartId: cart.id, productId } });
      if (existing) {
        existing.quantity = existing.quantity + quantity;
        await existing.save();
      } else {
        await CartItem.create({ cartId: cart.id, productId, quantity });
      }
    }

    const updated = await CartItem.findAll({ where: { cartId: cart.id }, include: [{ model: Product }] });

    res.json({ success: true, data: updated.map((it: any) => ({ id: it.id, productId: it.productId, quantity: it.quantity, product: it.product })) });
  } catch (err) {
    next(err);
  }
};

// POST /api/cart/items -> add single item or update quantity
export const addOrUpdateItem = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) return next(new AppError('Not authorized', 401));

    const { productId, quantity } = req.body;
    if (!productId) return next(new AppError('productId is required', 400));

    const [cart] = await Cart.findOrCreate({ where: { userId } });

    const existing = await CartItem.findOne({ where: { cartId: cart.id, productId } });
    if (existing) {
      existing.quantity = Number(quantity) ?? (existing.quantity + 1);
      await existing.save();
    } else {
      await CartItem.create({ cartId: cart.id, productId: Number(productId), quantity: Number(quantity) || 1 });
    }

    const updated = await CartItem.findAll({ where: { cartId: cart.id }, include: [{ model: Product }] });

    res.json({ success: true, data: updated.map((it: any) => ({ id: it.id, productId: it.productId, quantity: it.quantity, product: it.product })) });
  } catch (err) {
    next(err);
  }
};