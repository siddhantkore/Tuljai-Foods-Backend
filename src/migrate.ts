import syncDatabase from './models';

(async () => {
  try {
    console.log('Running database migration (non-destructive) ...');
    await syncDatabase();
    console.log('Done.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
})();