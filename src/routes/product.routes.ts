import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = express.Router();

router.route('/').get(getProducts).post(protect, authorize('ADMIN'), createProduct);
router
  .route('/:id')
  .get(getProduct)
  .put(protect, authorize('ADMIN'), updateProduct)
  .delete(protect, authorize('ADMIN'), deleteProduct);

export default router;