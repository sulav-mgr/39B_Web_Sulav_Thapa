require('dotenv').config();
const pool = require('./src/config/database');
const { createApp } = require('./src/app');
const { ensureStorageDirectory } = require('./src/utils/file-storage');

async function startServer() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Configure backend/.env.');
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.');
  }

  await ensureStorageDirectory();
  await pool.query('SELECT 1');
  const app = createApp({ db: pool });
  const port = Number.parseInt(process.env.PORT || '5000', 10);
  const server = app.listen(port, () => console.log(`StudySwap Nepal API listening on http://localhost:${port}`));

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  return server;
}

if (require.main === module) {
  startServer().catch(async (error) => {
    console.error('Could not start StudySwap Nepal API:', error.message);
    await pool.end();
    process.exitCode = 1;
  });
}

module.exports = { startServer };
