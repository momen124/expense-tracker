import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  MONGO_URI: z.string().url().min(1),
  PORT: z.string().default('4000'),
  SESSION_SECRET: z.string().min(1),
  NODE_ENV: z.enum(['development', 'production']).default('development'),
});

const env = envSchema.parse(process.env);

export default {
  mongoUri: env.MONGO_URI,
  port: parseInt(env.PORT, 10),
  sessionSecret: env.SESSION_SECRET,
  isProduction: env.NODE_ENV === 'production',
};