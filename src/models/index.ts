import sequelize from '../config/db.config';
import User from './user.model';
import Category from './category.model';
import Product from './product.model';
import Order from './order.model';
import OrderItem from './orderItem.model';
import Payment from './payment.model';
import Review from './review.model';
import Discount from './discount.model';
import Carrier from './carrier.model';
import Shipment from './shipment.model';
import Tracking from './tracking.model';
import ProductMedia from './productMedia.model';
import Cart from './cart.model';
import CartItem from './cartItem.model';

// Associations
User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

Product.hasMany(ProductMedia, { foreignKey: 'productId', as: 'media', onDelete: 'CASCADE' });
ProductMedia.belongsTo(Product, { foreignKey: 'productId' });

Category.hasMany(Product, { foreignKey: 'categoryId' });
Product.belongsTo(Category, { as: 'category', foreignKey: 'categoryId' });

Category.hasMany(Category, { as: 'children', foreignKey: 'parentId', onDelete: 'CASCADE' });
Category.belongsTo(Category, { as: 'parent', foreignKey: 'parentId' });

Category.hasMany(Discount, { foreignKey: 'categoryId' });
Discount.belongsTo(Category, { as: 'category', foreignKey: 'categoryId' });

Order.hasOne(Payment, { foreignKey: 'orderId' });
Payment.belongsTo(Order, { foreignKey: 'orderId' });

User.hasMany(Review, { foreignKey: 'userId' });
Review.belongsTo(User, { foreignKey: 'userId' });

Product.hasMany(Review, { foreignKey: 'productId' });
Review.belongsTo(Product, { foreignKey: 'productId' });

Order.hasMany(Review, { foreignKey: 'orderId' });
Review.belongsTo(Order, { foreignKey: 'orderId' });

Order.hasOne(Shipment, { foreignKey: 'orderId' });
Shipment.belongsTo(Order, { foreignKey: 'orderId' });

Carrier.hasMany(Shipment, { foreignKey: 'carrierId' });
Shipment.belongsTo(Carrier, { foreignKey: 'carrierId' });

Shipment.hasMany(Tracking, { foreignKey: 'shipmentId' });
Tracking.belongsTo(Shipment, { foreignKey: 'shipmentId' });

// Sync database
const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    // By default we run a safe sync that only creates missing tables.
    // Set DB_ALTER=true to enable destructive `alter` operations (only for development or explicit migrations).
    const useAlter = process.env.DB_ALTER === 'true';
    if (useAlter) {
      console.log('Running sequelize.sync({ alter: true })');
      await sequelize.sync({ alter: true });
      console.log('Database synced (alter).');
    } else {
      console.log('Running sequelize.sync() (non-destructive)');
      await sequelize.sync();
      console.log('Database synced.');
    }
  } catch (error: any) {
    // Specific handling for already-existing index errors during sync on MySQL
    const isDuplicateIndex = error?.parent?.errno === 1061 || error?.parent?.code === 'ER_DUP_KEYNAME';
    if (isDuplicateIndex) {
      console.warn('Duplicate index detected during sync; ignoring and continuing.');
      return;
    }

    // Fail fast if DB connection cannot be established when MySQL config is present.
    console.error('Unable to connect to the database:', error);
    if (process.env.DB_HOST && process.env.DB_NAME) {
      console.error('DB_HOST and DB_NAME are set. Ensure the MySQL host is reachable from this environment and credentials are correct. Exiting.');
      throw error;
    }
    // Otherwise, throw so caller knows something went wrong
    throw error;
  }
};

export default syncDatabase;