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

const userResolvers = {
  Query: {
    authUser: async (_: unknown, __: unknown, { req }: GraphQLContext): Promise<any | null> => {
      try {
        const user = req.user as IUser | undefined;
        if (!user) return null;
        return { _id: user._id.toString(), username: user.username, email: user.email };
      } catch (error: any) {
        logger.error('authUser error:', error);
        return null;
      }
    },
  },
  Mutation: {
    signup: async (_: unknown, { username, email, password }: any, { req }: GraphQLContext): Promise<any> => {
      try {
        userInputSchema.parse({ username, email, password });
        
        // Check if user already exists
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
          throw new AppError('User already exists', 400);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ username, email, password: hashedPassword });
        await user.save();
        logger.info(`User signed up: ${email}`);
        
        return new Promise((resolve, reject) => {
          req.login(user, (err: any) => {
            if (err) {
              logger.error('Signup login error:', err);
              return reject(new AppError('Failed to log in after signup', 500));
            }
            resolve({ _id: user._id.toString(), username: user.username, email: user.email });
          });
        });
      } catch (error: any) {
        logger.error('Signup error:', error);
        if (error instanceof z.ZodError) {
          throw new AppError(error.issues[0].message, 400);
        }
        if (error instanceof AppError) throw error;
        throw new AppError('Failed to sign up', 500);
      }
    },
    login: async (_: unknown, { email, password }: any, { req }: GraphQLContext): Promise<any> => {
      try {
        loginInputSchema.parse({ email, password });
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
              logger.info(`User logged in: ${email}`);
              resolve({ _id: user._id.toString(), username: user.username, email: user.email });
            });
          })(req, req.res!, { body: { email, password } });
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