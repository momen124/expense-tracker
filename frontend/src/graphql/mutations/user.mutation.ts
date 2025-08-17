import { gql } from '@apollo/client';

export const SIGN_UP = gql`
  mutation SignUp($input: UserInput!) {
    signup(input: $input) {
      id
      username
      email
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      id
      username
      email
    }
  }
`;

export const LOGOUT = gql`
  mutation Logout {
    logout
  }
`;