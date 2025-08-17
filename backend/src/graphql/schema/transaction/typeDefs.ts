import { gql } from 'graphql-tag';

const transactionTypeDefs = gql`
  type Transaction {
    _id: ID!
    description: String!
    paymentType: String!
    category: String!
    amount: Float!
    location: String
    date: String!
    user: User!
  }

  type CategoryStats {
    category: String!
    totalAmount: Float!
  }

  type Query {
    transactions: [Transaction!]!
    transaction(_id: ID!): Transaction
    categoryStats: [CategoryStats!]!
  }

  type Mutation {
    createTransaction(
      description: String!
      paymentType: String!
      category: String!
      amount: Float!
      location: String
      date: String!
    ): Transaction!
    updateTransaction(
      _id: ID!
      description: String
      paymentType: String
      category: String
      amount: Float
      location: String
      date: String
    ): Transaction!
    deleteTransaction(_id: ID!): Boolean!
  }
`;

export default transactionTypeDefs;