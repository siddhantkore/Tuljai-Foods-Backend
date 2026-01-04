import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/db.config';

interface CarrierAttributes {
  id: number;
  name: string;
  contactEmail: string;
  contactPhone: string;
  trackingUrl: string;
}

interface CarrierCreationAttributes extends Optional<CarrierAttributes, 'id'> {}

class Carrier extends Model<CarrierAttributes, CarrierCreationAttributes> implements CarrierAttributes {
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
    tableName: 'carriers',
    timestamps: true,
  }
);

export default Carrier;
