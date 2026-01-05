import express from 'express';
import { getCart, mergeCart, addOrUpdateItem } from '../controllers/cart.controller';
import { protect } from '../middlewares/auth.middleware';

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post('/merge', mergeCart);
router.post('/items', addOrUpdateItem);

export default router;