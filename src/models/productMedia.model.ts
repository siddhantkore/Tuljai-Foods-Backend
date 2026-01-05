import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db.config';
import Product from './product.model';

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
}

class ProductMedia extends Model {
  public id!: number;
  public productId!: number;
  public url!: string;
  public type!: MediaType;
}

ProductMedia.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    productId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: 'id',
      },
    },
    url: {
      type: DataTypes.STRING(512),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(MediaType.IMAGE, MediaType.VIDEO),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'ProductMedia',
    timestamps: true,
  }
);

export default ProductMedia;
