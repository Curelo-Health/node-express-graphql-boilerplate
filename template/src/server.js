const { app, mountGraphQL } = require('./app');
const config = require('./config');
const prisma = require('./config/prisma');
const logger = require('./utils/logger');

async function start() {
  await prisma.$connect();
  logger.info('Connected to DB via Prisma');

  mountGraphQL(app);

  const server = app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} [${config.env}]`);
    logger.info(`REST base:    http://localhost:${config.port}/api/v1`);
    logger.info(`GraphQL:      http://localhost:${config.port}${config.graphql.path}`);
  });

  const shutdown = async () => {
    logger.info('Shutting down...');
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
