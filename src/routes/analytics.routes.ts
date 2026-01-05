import * as express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getSalesAnalytics } from '../controllers/analytics.controller';

const router = express.Router();

// Protect all routes with admin authorization
router.use(protect, authorize(UserRole.ADMIN));

router.route('/sales').get(getSalesAnalytics);

export default router;
