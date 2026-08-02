import { createYoga, createSchema } from 'graphql-yoga';
import { mergeTypeDefs, mergeResolvers } from '@graphql-tools/merge';

import userSchema from './user/user.schema.js';
import userResolvers from './user/user.graphql.js';
import productSchema from './product/product.schema.js';
import productResolvers from './product/product.graphql.js';

import config from '../config/index.js';
import logger from '../utils/logger.js';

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

export default mountGraphQL;
