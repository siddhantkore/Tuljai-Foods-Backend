import { Sequelize } from 'sequelize';
import mysql2 from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const logging = !isProduction ? console.log : false;

// Prefer a full connection URL if provided (CONN_URL). Fallback to DB_HOST/DB_NAME, otherwise use sqlite.
const useConnUrl = Boolean(process.env.CONN_URL);
const useMySQL = useConnUrl || Boolean(process.env.DB_HOST && process.env.DB_NAME);

const sequelize = useMySQL
  ? (useConnUrl
      ? new Sequelize(process.env.CONN_URL as string, {
          dialect: 'mysql',
          dialectModule: mysql2,
          logging,
        })
      : new Sequelize(
          process.env.DB_NAME as string,
          process.env.DB_USER || 'root',
          process.env.DB_PASSWORD || '',
          {
            host: process.env.DB_HOST as string,
            dialect: 'mysql',
            dialectModule: mysql2,
            logging,
          }
        ))
  : new Sequelize({
      dialect: 'sqlite',
      storage: './database.sqlite',
      logging,
    });

export default sequelize;