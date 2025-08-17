import { gql } from '@apollo/client';

export const GET_AUTHENTICATED_USER = gql`
  query GetAuthenticatedUser {
    authUser {
      _id
      username
      email
      profilePicture
    }
  }
`;

export const GET_USER_AND_TRANSACTIONS = gql`
  query GetUserAndTransactions($userId: ID!) {
    user(id: $userId) {
      _id
      username
      transactions {
        _id
        description
        paymentType
        category
        amount
        location
        date
      }
    }
  }
`;