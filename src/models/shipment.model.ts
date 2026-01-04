import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/db.config';
import Order from './order.model';
import Carrier from './carrier.model';

interface ShipmentAttributes {
  id: number;
  orderId: number;
  carrierId: number;
  trackingNumber: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
}

interface ShipmentCreationAttributes extends Optional<ShipmentAttributes, 'id'> {}

class Shipment extends Model<ShipmentAttributes, ShipmentCreationAttributes> implements ShipmentAttributes {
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
    tableName: 'shipments',
    timestamps: true,
  }
);

export default Shipment;
