Tuljai Foods Backend

## Recent fixes
- Backend product creation now accepts `category` (name) and resolves to `categoryId` if needed.
- Product API responses now include `category` (string) for frontend compatibility.
- Cloudinary, multer and upload handling improved.
- TypeScript build errors fixed and dependencies added.

## Notes about seeding
- Seeding is **disabled by default**. The app will not insert hardcoded data unless you explicitly enable it.
- To run the seed during server start set the environment variable: `SEED_DB=true` (e.g. `SEED_DB=true npm run dev`).
- You can still run the seeder manually with the npm script: `npm run db:seed` (for one-off seeding).

## Database schema updates
- The server now runs a **non-destructive** schema sync by default (it only creates missing tables).
- To enable Sequelize's destructive `alter` behavior (use with caution and only in development), set `DB_ALTER=true` when starting the server.

## MySQL / Railway
- If `DB_HOST` and `DB_NAME` are provided in your environment (for example, when using Railway), the server will use **MySQL** as the database (or provide a `CONN_URL`).
- If no MySQL config is detected, the server will fall back to a local SQLite file (only for convenience).

Run migrations (create missing tables)
- To create tables without seeding, run:

  ```bash
  npm run db:migrate
  ```

- To create tables and run the seed, set `SEED_DB=true` and start the server or run `npm run db:seed` for a one-off seed.
