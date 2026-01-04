import app from './app';
import syncDatabase from './models';
import seedDatabase from './models/seed';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await syncDatabase();
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();