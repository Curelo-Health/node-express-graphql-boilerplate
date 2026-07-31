const { PrismaClient } = require('@prisma/client');
const config = require('./index');

/**
 * Single shared PrismaClient instance for the whole app.
 * Cached on `global` so nodemon's hot-reload in dev doesn't open a new
 * connection pool on every file change.
 */
const globalForPrisma = global;

const prisma =
  globalForPrisma.__prisma ||
  new PrismaClient({
    log: config.env === 'development' ? ['warn', 'error'] : ['error'],
  });

if (config.env !== 'production') {
  globalForPrisma.__prisma = prisma;
}

module.exports = prisma;
