import { gql } from '@apollo/client';

export const CREATE_TRANSACTION = gql`
  mutation CreateTransaction(
    $description: String!
    $paymentType: String!
    $category: String!
    $amount: Float!
    $location: String
    $date: String!
  ) {
    createTransaction(
      description: $description
      paymentType: $paymentType
      category: $category
      amount: $amount
      location: $location
      date: $date
    ) {
      _id
      description
      paymentType
      category
      amount
      location
      date
    }
  }
`;

export const UPDATE_TRANSACTION = gql`
  mutation UpdateTransaction(
    $_id: ID!
    $description: String
    $paymentType: String
    $category: String
    $amount: Float
    $location: String
    $date: String
  ) {
    updateTransaction(
      _id: $_id
      description: $description
      paymentType: $paymentType
      category: $category
      amount: $amount
      location: $location
      date: $date
    ) {
      _id
      description
      paymentType
      category
      amount
      location
      date
    }
  }
`;

export const DELETE_TRANSACTION = gql`
  mutation DeleteTransaction($_id: ID!) {
    deleteTransaction(_id: $_id)
  }
`;