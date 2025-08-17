import { mergeTypeDefs, mergeResolvers } from '@graphql-tools/merge';
import userTypeDefs from './user/typeDefs';
import userResolvers from './user/resolvers';
import transactionTypeDefs from './transaction/typeDefs';
import transactionResolvers from './transaction/resolvers';


export const typeDefs = mergeTypeDefs([userTypeDefs, transactionTypeDefs]);
export const resolvers = mergeResolvers([userResolvers, transactionResolvers]);