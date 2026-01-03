import app from './app';
import syncDatabase from './models';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await syncDatabase();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();