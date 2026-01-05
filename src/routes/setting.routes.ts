import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/setting.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(protect, authorize('ADMIN'));

router.route('/')
  .get(getSettings)
  .put(updateSettings);

export default router;
