import { Router } from 'express';
import { getAllPayments } from '../controllers/payment.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.route('/admin').get(protect, authorize('ADMIN'), getAllPayments);

export default router;
