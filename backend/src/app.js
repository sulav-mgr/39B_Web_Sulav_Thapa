require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const pool = require('./config/database');
const authRoutes = require('./routes/auth.routes');
const subjectRoutes = require('./routes/subjects.routes');
const materialRoutes = require('./routes/materials.routes');
const adminRoutes = require('./routes/admin.routes');
const fileRoutes = require('./routes/files.routes');
const profileImageRoutes = require('./routes/profile-images.routes');
const { notFound, errorHandler } = require('./middleware/error.middleware');

function createApp({ db = pool } = {}) {
  const app = express();
  app.locals.db = db;
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5500', credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  app.get('/api/health', async (req, res, next) => {
    try {
      await app.locals.db.query('SELECT 1');
      res.json({ success: true, message: 'StudySwap Nepal API and database are available.' });
    } catch (error) { next(error); }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/subjects', subjectRoutes);
  app.use('/api/materials', materialRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/files', fileRoutes);
  app.use('/api/profile-images', profileImageRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
