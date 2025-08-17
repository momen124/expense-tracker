import { GraphQLError } from 'graphql';
import { createLogger, format, transports } from 'winston';

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function formatError(error: GraphQLError) {
  const originalError = error.originalError as AppError;
  return {
    message: error.message,
    statusCode: originalError?.statusCode || 500,
    path: error.path,
  };
}

export const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.json()
  ),
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' }),
  ],
});