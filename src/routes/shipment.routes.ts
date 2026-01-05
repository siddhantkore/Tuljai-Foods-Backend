import express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getShipments, createShipment, updateShipmentStatus, trackShipment } from '../controllers/shipment.controller';

const router = express.Router();

// Admin routes
router.use(protect, authorize(UserRole.ADMIN));

router.route('/')
  .get(getShipments)
  .post(createShipment);

router.route('/:id')
  .put(updateShipmentStatus);

// Public route
router.get('/:trackingNumber/track', trackShipment);

export default router;
