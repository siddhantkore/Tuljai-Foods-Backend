import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db.config';
import Shipment from './shipment.model';

class Tracking extends Model {
  public id!: number;
  public shipmentId!: number;
  public status!: string;
  public location!: string;
  public timestamp!: Date;
}

Tracking.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    shipmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Shipment,
        key: 'id',
      },
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Tracking',
    timestamps: false,
  }
);

export default Tracking;
