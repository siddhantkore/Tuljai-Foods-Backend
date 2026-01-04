import sequelize from '../config/db.config';
import User from './user.model';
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

// Associations
User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

Product.hasMany(ProductMedia, { foreignKey: 'productId', as: 'media' });
ProductMedia.belongsTo(Product, { foreignKey: 'productId' });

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
    await sequelize.sync({ alter: true }); // Use alter in development
    console.log('Database synced.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

export default syncDatabase;