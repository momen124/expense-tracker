import { gql } from 'graphql-tag';

const userTypeDefs = gql`
 type User {
  _id: ID!
  username: String!
  email: String!
  transactions: [Transaction!]
}

type Query {
  users: [User!]!
  user(_id: ID!): User
  authUser: User
}

type Mutation {
  signup(username: String!, email: String!, password: String!): User!
  login(email: String!, password: String!): User!
  logout: Boolean!
}
`;

export default userTypeDefs;