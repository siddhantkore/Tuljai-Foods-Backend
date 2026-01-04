import express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getCarriers, createCarrier, updateCarrier, deleteCarrier } from '../controllers/carrier.controller';

const router = express.Router();

// Protect all routes with admin authorization
router.use(protect, authorize(UserRole.ADMIN));

router.route('/')
  .get(getCarriers)
  .post(createCarrier);

router.route('/:id')
  .put(updateCarrier)
  .delete(deleteCarrier);

export default router;
