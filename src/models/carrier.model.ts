import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db.config';

class Carrier extends Model {
  public id!: number;
  public name!: string;
  public contactEmail!: string;
  public contactPhone!: string;
  public trackingUrl!: string;
}

Carrier.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contactEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contactPhone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    trackingUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Carrier',
    timestamps: true,
  }
);

export default Carrier;
