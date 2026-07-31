const prisma = require('../config/prisma');

/**
 * Data-access layer for the User resource.
 * Only files in models/ talk to the Prisma client — services call these,
 * so swapping the ORM later touches models/ alone.
 */
const findAll = async () => {
  return prisma.user.findMany();
};

const findById = async (id) => {
  return prisma.user.findUnique({ where: { id } });
};

const create = async (data) => {
  return prisma.user.create({ data });
};

module.exports = { findAll, findById, create };
