import gql from 'graphql-tag';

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

export default productSchema;
