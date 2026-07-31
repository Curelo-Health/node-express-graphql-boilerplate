const prisma = require('../config/prisma');

/**
 * Data-access layer for the Product resource.
 * Only files in models/ talk to the Prisma client — the GraphQL-only
 * product service calls these instead of importing @prisma/client directly.
 */
const findAll = async () => {
  return prisma.product.findMany();
};

const findById = async (id) => {
  return prisma.product.findUnique({ where: { id } });
};

const create = async (data) => {
  return prisma.product.create({ data });
};

module.exports = { findAll, findById, create };
