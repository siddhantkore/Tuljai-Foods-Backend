import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db.config';

class Setting extends Model {
  public id!: number;
  public key!: string;
  public value!: string;
}

Setting.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    value: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Setting',
    timestamps: true,
  }
);

export default Setting;
