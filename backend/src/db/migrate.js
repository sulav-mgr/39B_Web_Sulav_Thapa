require('dotenv').config();
const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('../config/database');

async function runMigrations(database = pool) {
  const migrationId = '001_initial_schema';
  const migrationPath = path.join(__dirname, 'migrations', `${migrationId}.sql`);
  const migrationSql = await fs.readFile(migrationPath, 'utf8');
  const client = await database.connect();

  try {
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        migration_id VARCHAR(150) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const applied = await client.query('SELECT migration_id FROM schema_migrations WHERE migration_id = $1', [migrationId]);
    if (applied.rowCount === 0) {
      await client.query(migrationSql);
      await client.query('INSERT INTO schema_migrations (migration_id) VALUES ($1)', [migrationId]);
      console.log(`Applied migration: ${migrationId}`);
    } else {
      console.log(`Migration already applied: ${migrationId}`);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => pool.end())
    .catch(async (error) => {
      console.error('Database migration failed:', error.message);
      await pool.end();
      process.exitCode = 1;
    });
}

module.exports = { runMigrations };
