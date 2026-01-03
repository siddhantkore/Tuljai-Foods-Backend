import express from 'express';
import { createReview, getProductReviews } from '../controllers/review.controller';
import { protect } from '../middlewares/auth.middleware';

const router = express.Router();

router.route('/:productId').get(getProductReviews);
router.route('/').post(protect, createReview);

export default router;