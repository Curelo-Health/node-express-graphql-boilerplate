const userService = require('./user.service');

// Resolvers for the User domain. Register this in src/graphql/index.js.
const userResolvers = {
  Query: {
    users: async () => userService.getAllUsers(),
    user: async (_parent, { id }) => userService.getUserById(id),
  },
};

module.exports = userResolvers;
