import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';
import { protect, authorize } from '../middlewares/auth.middleware';
import upload from '../middlewares/upload.middleware';

const router = express.Router();

router.route('/').get(getProducts).post(protect, authorize('ADMIN'), upload.array('media', 10), createProduct);
router
  .route('/:id')
  .get(getProduct)
  .put(protect, authorize('ADMIN'), upload.array('media', 10), updateProduct)
  .delete(protect, authorize('ADMIN'), deleteProduct);

export default router;