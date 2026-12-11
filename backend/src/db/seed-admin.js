require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { isValidEmail } = require('../utils/validation');

async function seedAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !isValidEmail(email) || !password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Set ADMIN_NAME, a valid ADMIN_EMAIL and an ADMIN_PASSWORD (12 to 72 UTF-8 bytes) in backend/.env.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'Admin')
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email, role`,
    [name, email, passwordHash],
  );

  if (result.rowCount === 0) {
    console.log('An account already uses that email; no account or password was changed.');
  } else {
    console.log(`Created admin account: ${result.rows[0].email}`);
  }
}

if (require.main === module) {
  seedAdmin()
    .catch((error) => {
      console.error('Admin seed failed:', error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { seedAdmin };
