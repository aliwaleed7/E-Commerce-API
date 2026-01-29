/**
 * Server Entry Point
 * Initializes database connection and starts the Express server
 */

require('dotenv').config();
const app = require('./app');
const prisma = require('./src/config/prisma');
const redisClient = require('./src/config/redis');
const { connectRedis } = redisClient;
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 9000;

// Start server
const startServer = async () => {
  try {
    // Connect to Redis first
    await connectRedis();
    logger.info('Redis connected successfully');
    
    // Test database connection with Prisma
    await prisma.$connect();
    logger.info('Database connected successfully (Prisma ORM)');
    
    // Get database info
    const result = await prisma.$queryRaw`SELECT current_database()`;
    logger.info(`Connected to database: ${result[0].current_database}`);
    
    // Start the Express server
    app.listen(PORT, () => {
      logger.info('='.repeat(50));
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`URL: http://localhost:${PORT}`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
      logger.info('='.repeat(50));
    });
  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

// Graceful shutdown handlers
process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM signal received: closing server gracefully');
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT signal received: closing server gracefully');
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
  await prisma.$disconnect();
  process.exit(0);
});

// Start the application
startServer();
