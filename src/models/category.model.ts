import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db.config';

class Category extends Model {
  public id!: number;
  public name!: string;
  public description?: string;
  public parentId?: number | null;

  public readonly children?: Category[];
}

Category.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    parentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Categories',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    modelName: 'Category',
    timestamps: true,
  }
);

export default Category;
