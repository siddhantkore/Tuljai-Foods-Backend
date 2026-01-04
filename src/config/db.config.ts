import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const logging = !isProduction ? console.log : false;

const sequelize = new Sequelize(process.env.DATABASE_URL || '', {
  dialect: 'mysql',
  logging,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

export default sequelize;