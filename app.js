/**
 * Application Setup
 * Middleware configuration and route forwarding
 */

const express = require('express');
const morgan = require('morgan');
const logger = require('./src/utils/logger');
const authRoutes = require('./src/routes/auth.routes');

const app = express();

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (Morgan)
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined', { stream: logger.stream }));
} else {
  app.use(morgan('dev'));
}

// CORS middleware (allow all origins for now)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Static files
app.use(express.static('public'));

// ============================================
// ROUTE FORWARDING
// ============================================

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'E-Commerce Express API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      api: '/api/v1'
    }
  });
});

// Health check route
app.get('/health', async (req, res) => {
  const prisma = require('./src/config/prisma');
  try {
    await prisma.$queryRaw`SELECT NOW()`;
    res.json({
      status: 'healthy',
      database: 'connected (Prisma ORM)',
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message
    });
  }
});

// API Routes
app.use('/api/v1/auth', authRoutes);


// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

// 404 handler - Route not found
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error('Application Error', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;


