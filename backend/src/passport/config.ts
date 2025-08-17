import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import User, { IUser } from '@/models/User';
import { logger } from '@/middleware/error';

passport.use(
  new LocalStrategy(
    { usernameField: 'email' },
    async (email: string, password: string, done: (error: any, user?: IUser | false) => void) => {
      try {
        const user = await User.findOne({ email });
        if (!user) {
          logger.warn(`Login attempt failed: User not found for email ${email}`);
          return done(null, false);
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          logger.warn(`Login attempt failed: Invalid password for email ${email}`);
          return done(null, false);
        }
        logger.info(`User logged in: ${email}`);
        return done(null, user);
      } catch (error) {
        logger.error('LocalStrategy error:', error);
        return done(error);
      }
    }
  )
);

passport.serializeUser((user: any, done: (err: any, id?: string) => void) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done: (err: any, user?: IUser | null) => void) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    logger.error('Deserialize user error:', error);
    done(error, null);
  }
});

export default passport;