import express from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../models/user.model';
import { getProducts, createProduct, updateProduct, deleteProduct, getUsers, updateUser, deleteUser } from '../controllers/admin.controller';
import upload from '../middlewares/upload.middleware';

const router = express.Router();

// Protect all routes with admin authorization
router.use(protect, authorize(UserRole.ADMIN));

// Product management routes
router.route('/products')
  .get(getProducts)
  .post(upload.array('media', 10), createProduct);

router.route('/products/:id')
  .put(upload.array('media', 10), updateProduct)
  .delete(deleteProduct);

// User management routes
router.route('/users')
  .get(getUsers);

router.route('/users/:id')
  .put(updateUser)
  .delete(deleteUser);


export default router;
