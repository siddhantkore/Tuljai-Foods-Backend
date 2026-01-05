import express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller';

const router = express.Router();

// Public route
router.route('/').get(getCategories);

// Admin routes
router.use(protect, authorize(UserRole.ADMIN));

router.route('/')
  .post(createCategory);

router.route('/:id')
  .put(updateCategory)
  .delete(deleteCategory);

export default router;
