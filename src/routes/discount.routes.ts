import express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getDiscounts, createDiscount, updateDiscount, deleteDiscount } from '../controllers/discount.controller';

const router = express.Router();

// Public route
router.route('/').get(getDiscounts);

// Admin routes
router.use(protect, authorize(UserRole.ADMIN));

router.route('/')
  .post(createDiscount);

router.route('/:id')
  .put(updateDiscount)
  .delete(deleteDiscount);

export default router;
