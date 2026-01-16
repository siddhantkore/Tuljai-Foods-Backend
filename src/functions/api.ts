import serverless from 'serverless-http';
import app from '../app';
import syncDatabase from '../models';

let isSynced = false;

export const handler = async (event: any, context: any) => {
  if (!isSynced) {
    try {
      await syncDatabase();
      isSynced = true;
    } catch (error) {
      console.error('Database synchronization failed:', error);
    }
  }
  
  return await serverless(app)(event, context);
};
