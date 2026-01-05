import express from 'express';
import {
  createOrder,
  getOrders,
  getAllOrders,
  updateOrderStatus,
  createFestivalOrder,
  updateFestivalOrderApproval,
} from '../controllers/order.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = express.Router();

router.route('/').post(protect, createOrder).get(protect, getOrders);
router.get('/admin', protect, authorize('ADMIN'), getAllOrders);
router.put('/:id/status', protect, authorize('ADMIN'), updateOrderStatus);
router.post('/festival', protect, createFestivalOrder);
router.put('/:id/approval', protect, authorize('ADMIN'), updateFestivalOrderApproval);

export default router;