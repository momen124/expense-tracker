import bcrypt from 'bcryptjs';
import { z } from 'zod';
import passport from '@/passport/config';
import User, { IUser } from '@/models/User';
import { GraphQLContext } from '@/types/context';
import { AppError, logger } from '@/middleware/error';

const userInputSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginInputSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

interface UserType {
  id: string;
  username: string;
  email: string;
  transactions: any[];
}

interface SignupArgs {
  username: string;
  email: string;
  password: string;
}

interface LoginArgs {
  email: string;
  password: string;
}

interface QueryContext {
  id: string;
}

const userResolvers = {
  Query: {
    users: async (_: unknown, __: unknown, { req }: GraphQLContext): Promise<any[]> => {
      const currentUser = req.user as IUser | undefined;
      if (!currentUser) throw new AppError('Unauthorized', 401);
      try {
        const users = await User.find();
        return users.map(user => ({
          _id: user._id.toString(),
          username: user.username,
          email: user.email,
          transactions: [],
        }));
      } catch (error: any) {
        logger.error('Users query error:', error);
        throw new AppError('Failed to fetch users', 500);
      }
    },
    user: async (_: unknown, { _id }: { _id: string }, { req }: GraphQLContext): Promise<any> => {
      const currentUser = req.user as IUser | undefined;
      if (!currentUser) throw new AppError('Unauthorized', 401);
      try {
        const user = await User.findById(_id);
        if (!user) throw new AppError('User not found', 404);
        return { _id: user._id.toString(), username: user.username, email: user.email, transactions: [] };
      } catch (error: any) {
        logger.error(`User query error for id ${_id}:`, error);
        throw new AppError('Failed to fetch user', 500);
      }
    },
    authUser: async (_: unknown, __: unknown, { req }: GraphQLContext): Promise<any | null> => {
      try {
        const user = req.user as IUser | undefined;
        if (!user) return null;
        return { _id: user._id.toString(), username: user.username, email: user.email, transactions: [] };
      } catch (error: any) {
        logger.error('authUser error:', error);
        throw new AppError('Failed to fetch authenticated user', 500);
      }
    },
  },
  Mutation: {
    signup: async (_: unknown, args: SignupArgs, { req }: GraphQLContext): Promise<UserType> => {
      try {
        userInputSchema.parse(args);
        const hashedPassword = await bcrypt.hash(args.password, 10);
        const user = new User({ username: args.username, email: args.email, password: hashedPassword });
        await user.save();
        logger.info(`User signed up: ${args.email}`);
        return new Promise((resolve, reject) => {
          req.login(user, (err: any) => {
            if (err) {
              logger.error('Signup login error:', err);
              return reject(new AppError('Failed to log in after signup', 500));
            }
            resolve({ id: user.id, username: user.username, email: user.email, transactions: [] });
          });
        });
      } catch (error: any) {
        logger.error('Signup error:', error);
        if (error instanceof z.ZodError) {
          throw new AppError(error.issues[0].message, 400);
        }
        throw new AppError('Failed to sign up', 500);
      }
    },
    login: async (_: unknown, args: LoginArgs, { req }: GraphQLContext): Promise<UserType> => {
      try {
        loginInputSchema.parse(args);
        return new Promise((resolve, reject) => {
          passport.authenticate('local', (err: Error | null, user: IUser | false) => {
            if (err) {
              logger.error('Login auth error:', err);
              return reject(new AppError('Authentication error', 500));
            }
            if (!user) return reject(new AppError('Invalid credentials', 401));
            req.login(user, (err: any) => {
              if (err) {
                logger.error('Login error:', err);
                return reject(new AppError('Failed to log in', 500));
              }
              logger.info(`User logged in: ${args.email}`);
              resolve({ id: user.id, username: user.username, email: user.email, transactions: [] });
            });
          })(req, req.res!, { body: args });
        });
      } catch (error: any) {
        logger.error('Login error:', error);
        if (error instanceof z.ZodError) {
          throw new AppError(error.issues[0].message, 400);
        }
        throw new AppError('Failed to log in', 500);
      }
    },
    logout: async (_: unknown, __: unknown, { req }: GraphQLContext): Promise<boolean> => {
      try {
        return new Promise((resolve, reject) => {
          req.logout((err: any) => {
            if (err) {
              logger.error('Logout error:', err);
              return reject(new AppError('Failed to log out', 500));
            }
            logger.info('User logged out');
            resolve(true);
          });
        });
      } catch (error: any) {
        logger.error('Logout error:', error);
        throw new AppError('Failed to log out', 500);
      }
    },
  },
};

export default userResolvers;