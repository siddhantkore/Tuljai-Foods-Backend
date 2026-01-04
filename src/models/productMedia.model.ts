import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/db.config';
import Product from './product.model';

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
}

interface ProductMediaAttributes {
  id: number;
  productId: number;
  url: string;
  type: MediaType;
}

interface ProductMediaCreationAttributes extends Optional<ProductMediaAttributes, 'id'> {}

class ProductMedia extends Model<ProductMediaAttributes, ProductMediaCreationAttributes> implements ProductMediaAttributes {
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
    tableName: 'product_media',
    timestamps: true,
  }
);

export default ProductMedia;
