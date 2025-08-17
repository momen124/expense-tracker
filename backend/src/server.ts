import express, { Express } from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { GraphQLFormattedError } from 'graphql';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import passport from '@/passport/config';
import { typeDefs, resolvers } from '@/graphql/schema';
import { connectDB } from '@/config/database';
import config from '@/config/env';
import { formatError, logger } from '@/middleware/error';
import { GraphQLContext } from '@/types/context';

const app: Express = express();

async function startServer() {
  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    formatError: (formattedError: GraphQLFormattedError, error: unknown) => {
      const originalError = error as any;
      return {
        message: formattedError.message || 'Internal server error',
        extensions: {
          code: originalError?.statusCode ? `HTTP_${originalError.statusCode}` : 'INTERNAL_SERVER_ERROR',
          path: formattedError.path,
        },
      };
    },
    csrfPrevention: false, // Disable CSRF for now (enable with proper tokens in production)
  });

  await server.start();

  app.use(
    cors({
      origin: 'http://localhost:5173',
      credentials: true, // Allow cookies for session
    })
  );
  app.use(express.json());
  app.use(
    session({
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        mongoUrl: config.mongoUri,
      }),
      cookie: { secure: config.isProduction, maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req, res }) => {
        return { req, res, user: req.user }; // Pass user from Passport
      },
    })
  );

  await connectDB();

  app.listen(config.port, () => {
    logger.info(`Server running at http://localhost:${config.port}/graphql`);
  });
}

startServer().catch((error: Error) => {
  logger.error('Server startup error:', error);
  process.exit(1);
});