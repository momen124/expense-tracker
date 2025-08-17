import { z } from 'zod';
import Transaction, { ITransaction } from '@/models/Transaction';
import User, { IUser } from '@/models/User';
import { GraphQLContext } from '@/types/context';
import { AppError, logger } from '@/middleware/error';

const transactionInputSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  paymentType: z.enum(['card', 'cash'], { message: 'Invalid payment type' }),
  category: z.enum(['saving', 'expense', 'investment'], { message: 'Invalid category' }),
  amount: z.number().positive('Amount must be positive'),
  location: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
});

const updateTransactionInputSchema = transactionInputSchema.partial().extend({
  _id: z.string().min(1, 'Transaction ID is required'),
});

const transactionResolvers = {
  Query: {
    transactions: async (_: unknown, __: unknown, { req }: GraphQLContext): Promise<any[]> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        const transactions = await Transaction.find({ userId: user._id });
        return transactions.map((t: ITransaction) => ({
          _id: t._id.toString(),
          description: t.description,
          paymentType: t.paymentType,
          category: t.category,
          amount: t.amount,
          location: t.location,
          date: t.date,
          user: { _id: user._id.toString(), username: user.username, email: user.email },
        }));
      } catch (error: any) {
        logger.error('Transactions query error:', error);
        throw new AppError('Failed to fetch transactions', 500);
      }
    },
    transaction: async (_: unknown, { _id }: { _id: string }, { req }: GraphQLContext): Promise<any> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        const transaction = await Transaction.findOne({ _id, userId: user._id });
        if (!transaction) throw new AppError('Transaction not found', 404);
        return {
          _id: transaction._id.toString(),
          description: transaction.description,
          paymentType: transaction.paymentType,
          category: transaction.category,
          amount: transaction.amount,
          location: transaction.location,
          date: transaction.date,
          user: { _id: user._id.toString(), username: user.username, email: user.email },
        };
      } catch (error: any) {
        logger.error(`Transaction query error for id ${_id}:`, error);
        throw error instanceof AppError ? error : new AppError('Failed to fetch transaction', 500);
      }
    },
    categoryStats: async (_: unknown, __: unknown, { req }: GraphQLContext): Promise<any[]> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        const stats = await Transaction.aggregate([
          { $match: { userId: user._id } },
          { $group: { _id: '$category', totalAmount: { $sum: '$amount' } } },
          { $project: { category: '$_id', totalAmount: 1, _id: 0 } }
        ]);
        return stats;
      } catch (error: any) {
        logger.error('Category stats error:', error);
        throw new AppError('Failed to fetch category statistics', 500);
      }
    },
  },
  Mutation: {
    createTransaction: async (
      _: unknown,
      input: any,
      { req }: GraphQLContext
    ): Promise<any> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        transactionInputSchema.parse(input);
        const transaction = new Transaction({ ...input, userId: user._id });
        await transaction.save();
        logger.info(`Transaction created by user ${user._id}: ${transaction._id}`);
        return {
          _id: transaction._id.toString(),
          description: transaction.description,
          paymentType: transaction.paymentType,
          category: transaction.category,
          amount: transaction.amount,
          location: transaction.location,
          date: transaction.date,
          user: { _id: user._id.toString(), username: user.username, email: user.email },
        };
      } catch (error: any) {
        logger.error('Create transaction error:', error);
        if (error instanceof z.ZodError) {
          throw new AppError(error.issues[0].message, 400);
        }
        throw new AppError('Failed to create transaction', 500);
      }
    },
    updateTransaction: async (
      _: unknown,
      { _id, ...input }: any,
      { req }: GraphQLContext
    ): Promise<any> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        updateTransactionInputSchema.parse({ _id, ...input });
        const transaction = await Transaction.findOneAndUpdate(
          { _id, userId: user._id },
          input,
          { new: true }
        );
        if (!transaction) throw new AppError('Transaction not found', 404);
        logger.info(`Transaction updated by user ${user._id}: ${transaction._id}`);
        return {
          _id: transaction._id.toString(),
          description: transaction.description,
          paymentType: transaction.paymentType,
          category: transaction.category,
          amount: transaction.amount,
          location: transaction.location,
          date: transaction.date,
          user: { _id: user._id.toString(), username: user.username, email: user.email },
        };
      } catch (error: any) {
        logger.error('Update transaction error:', error);
        if (error instanceof z.ZodError) {
          throw new AppError(error.issues[0].message, 400);
        }
        throw error instanceof AppError ? error : new AppError('Failed to update transaction', 500);
      }
    },
    deleteTransaction: async (_: unknown, { _id }: { _id: string }, { req }: GraphQLContext): Promise<boolean> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        const result = await Transaction.deleteOne({ _id, userId: user._id });
        if (result.deletedCount === 0) throw new AppError('Transaction not found', 404);
        logger.info(`Transaction deleted by user ${user._id}: ${_id}`);
        return true;
      } catch (error: any) {
        logger.error('Delete transaction error:', error);
        throw error instanceof AppError ? error : new AppError('Failed to delete transaction', 500);
      }
    },
  },
};

export default transactionResolvers;