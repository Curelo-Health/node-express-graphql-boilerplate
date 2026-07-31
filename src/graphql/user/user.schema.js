const { gql } = require('graphql-tag');

// SDL for the User domain. Register this in src/graphql/index.js.
const userSchema = gql`
  type User {
    id: ID!
    name: String!
  }

  type Query {
    users: [User!]!
    user(id: ID!): User
  }
`;

module.exports = userSchema;
