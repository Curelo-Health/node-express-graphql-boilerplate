const { gql } = require('graphql-tag');

// SDL for the Product domain. Register this in src/graphql/index.js.
const productSchema = gql`
  type Product {
    id: ID!
    name: String!
    price: Float!
  }

  type Query {
    products: [Product!]!
    product(id: ID!): Product
  }
`;

module.exports = productSchema;
