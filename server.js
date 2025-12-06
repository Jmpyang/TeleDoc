require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimiter = require('./middleware/rateLimiter');
const xssClean = require('./middleware/xssClean');
const auth = require('./middleware/auth');
const roleCheck = require('./middleware/roleCheck');
const logger = require('./utils/logger');

// Route imports
const superAdminRoutes = require('./admin/routes/superAdminRoutes.js');
const hospitalManagementRoutes = require('./admin/routes/hospitalManagementRoutes.js');
const adminDoctorRoutes = require('./adminDoctor/routes/adminDoctorRoutes.js');
const doctorRoutes = require('./doctor/routes/doctorRoutes.js');
const iotRoutes = require('./iot/routes/iotRoutes.js');
const sharedRoutes = require('./shared/routes/sharedRoutes.js');
const userRoutes = require('./user/routes/userRoutes.js');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(xssClean());
app.use(rateLimiter);
app.use(morgan('dev'));

// API routes
app.use('/api/admin', superAdminRoutes);
app.use('/api/admin/hospital', hospitalManagementRoutes);
app.use('/api/adminDoctor', adminDoctorRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/iot', iotRoutes);
app.use('/api/shared', sharedRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`RMDSBackend server running on port ${PORT}`);
  console.log('🤝 Handshake: Server has started and is ready to accept connections.');
});
