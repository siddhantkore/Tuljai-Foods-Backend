import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db.config';
import { OrderState } from './enums/orderStates.enum';

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

class Order extends Model {
  public id!: number;
  public userId!: number;
  public totalAmount!: number;
  public state!: OrderState;
  public orderDate!: Date;
  public deliveryDate!: Date | null;
  public address!: string;
  public isFestivalOrder!: boolean;
  public occasion!: string | null;
  public approvalStatus!: ApprovalStatus | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    state: {
      type: DataTypes.ENUM(...Object.values(OrderState)),
      allowNull: false,
      defaultValue: OrderState.CREATED,
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    deliveryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isFestivalOrder: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    occasion: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    approvalStatus: {
      type: DataTypes.ENUM(...Object.values(ApprovalStatus)),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Order',
  }
);

export default Order;