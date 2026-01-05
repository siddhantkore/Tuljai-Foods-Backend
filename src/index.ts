import app from './app';
import syncDatabase from './models';
import seedDatabase from './models/seed';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  console.log(`DB_ALTER=${process.env.DB_ALTER || 'false'}`);
  await syncDatabase();

  // Seed only when explicitly requested via env var (SEED_DB=true)
  if (process.env.SEED_DB === 'true') {
    console.log('SEED_DB=true — running database seed');
    await seedDatabase();
  } else {
    console.log('Skipping database seed (set SEED_DB=true to enable)');
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();