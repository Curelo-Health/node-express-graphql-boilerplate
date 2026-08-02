import dotenv from 'dotenv';

dotenv.config();

export default {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 4000,

  db: {
    // Prisma reads DATABASE_URL directly from process.env via schema.prisma;
    // exposed here too in case app code ever needs to reference it.
    url: process.env.DATABASE_URL,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },

  graphql: {
    path: process.env.GRAPHQL_PATH || '/graphql',
    playground: process.env.GRAPHQL_PLAYGROUND === 'true',
  },
};
