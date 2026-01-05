import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db.config';
import Order from './order.model';
import Carrier from './carrier.model';

class Shipment extends Model {
  public id!: number;
  public orderId!: number;
  public carrierId!: number;
  public trackingNumber!: string;
  public status!: 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
}

Shipment.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Order,
        key: 'id',
      },
    },
    carrierId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Carrier,
        key: 'id',
      },
    },
    trackingNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
  },
  {
    sequelize,
    modelName: 'Shipment',
    timestamps: true,
  }
);

export default Shipment;
