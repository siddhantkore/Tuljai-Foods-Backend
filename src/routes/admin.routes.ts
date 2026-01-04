import express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getProducts, createProduct, updateProduct, deleteProduct, getUsers, updateUser, deleteUser } from '../controllers/admin.controller';

const router = express.Router();

// Protect all routes with admin authorization
router.use(protect, authorize(UserRole.ADMIN));

// Product management routes
router.route('/products')
  .get(getProducts)
  .post(createProduct);

router.route('/products/:id')
  .put(updateProduct)
  .delete(deleteProduct);

// User management routes
router.route('/users')
  .get(getUsers);

router.route('/users/:id')
  .put(updateUser)
  .delete(deleteUser);


export default router;
