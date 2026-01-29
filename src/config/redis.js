/**
 * Redis Client Configuration
 * For OTP storage, rate limiting, and caching
 */

const redis = require('redis');

// Create Redis client
const redisClient = redis.createClient({
  url: process.env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('❌ Redis connection failed after 10 retries');
        return new Error('Redis connection failed');
      }
      return retries * 100; // Reconnect after retries * 100ms
    }
  }
});

// Error handling
redisClient.on('error', (err) => {
  const logger = require('../utils/logger');
  logger.error('Redis Client Error', { error: err.message });
});

redisClient.on('connect', () => {
  const logger = require('../utils/logger');
  logger.info('Redis connected successfully');
});

redisClient.on('reconnecting', () => {
  const logger = require('../utils/logger');
  logger.warn('Redis reconnecting...');
});

// Connect function to be called from index.js
async function connectRedis() {
  const logger = require('../utils/logger');
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  } catch (error) {
    logger.error('Failed to connect to Redis', { error: error.message });
    throw error;
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
});

process.on('SIGINT', async () => {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
});

module.exports = redisClient;
module.exports.connectRedis = connectRedis;

