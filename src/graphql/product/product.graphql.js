const productService = require('./product.service');

// Resolvers for the Product domain. Register this in src/graphql/index.js.
const productResolvers = {
  Query: {
    products: async () => productService.getAllProducts(),
    product: async (_parent, { id }) => productService.getProductById(id),
  },
};

module.exports = productResolvers;
