const { createYoga, createSchema } = require('graphql-yoga');
const { mergeTypeDefs, mergeResolvers } = require('@graphql-tools/merge');

const userSchema = require('./user/user.schema');
const userResolvers = require('./user/user.graphql');
const productSchema = require('./product/product.schema');
const productResolvers = require('./product/product.graphql');

const config = require('../config');
const logger = require('../utils/logger');

/**
 * Each resource gets its own graphql/<resource>/ folder:
 *   <resource>.schema.js   — SDL typeDefs
 *   <resource>.graphql.js  — resolvers
 *   <resource>.service.js  — business logic (delegates to services/ when the
 *                            resource also has a REST controller, or owns the
 *                            logic itself when it's GraphQL-only)
 *
 * Register every new domain's schema + resolvers here.
 */
const typeDefs = mergeTypeDefs([userSchema, productSchema]);
const resolvers = mergeResolvers([userResolvers, productResolvers]);

/**
 * Mounts a graphql-yoga endpoint onto an existing Express app.
 * Usage (in app.js): mountGraphQL(app);
 */
function mountGraphQL(app) {
  const schema = createSchema({ typeDefs, resolvers });

  const yoga = createYoga({
    schema,
    graphqlEndpoint: config.graphql.path,
    graphiql: config.graphql.playground,
    context: ({ req }) => ({ user: req && req.user }),
  });

  app.use(config.graphql.path, yoga);

  logger.info(`GraphQL ready at ${config.graphql.path}`);
}

module.exports = mountGraphQL;
