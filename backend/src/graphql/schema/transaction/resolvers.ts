import { z } from 'zod';
import Transaction, { ITransaction } from '@/models/Transaction';
import User, { IUser } from '@/models/User';
import { GraphQLContext } from '@/types/context';
import { AppError, logger } from '@/middleware/error';

const transactionInputSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  paymentType: z.enum(['Card', 'Cash'], { message: 'Invalid payment type' }),
  category: z.enum(['Food', 'Transport', 'Entertainment', 'Bills'], { message: 'Invalid category' }),
  amount: z.number().positive('Amount must be positive'),
  location: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
});

const updateTransactionInputSchema = transactionInputSchema.partial().extend({
  id: z.string().min(1, 'Transaction ID is required'),
});

interface TransactionType {
  id: string;
  description: string;
  paymentType: string;
  category: string;
  amount: number;
  location?: string;
  date: string;
  user: any;
}

interface CategoryStats {
  category: string;
  totalAmount: number;
}

interface QueryContext {
  id: string;
}

interface CreateTransactionArgs {
  description: string;
  paymentType: string;
  category: string;
  amount: number;
  location?: string;
  date: string;
}

interface UpdateTransactionArgs {
  id: string;
  description?: string;
  paymentType?: string;
  category?: string;
  amount?: number;
  location?: string;
  date?: string;
}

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
          user: { _id: user._id.toString(), username: user.username, email: user.email, transactions: [] },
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
        const owner = await User.findById(transaction.userId);
        if (!owner) throw new AppError('User not found', 404);
        return {
          _id: transaction._id.toString(),
          description: transaction.description,
          paymentType: transaction.paymentType,
          category: transaction.category,
          amount: transaction.amount,
          location: transaction.location,
          date: transaction.date,
          user: { _id: owner._id.toString(), username: owner.username, email: owner.email, transactions: [] },
        };
      } catch (error: any) {
        logger.error(`Transaction query error for id ${_id}:`, error);
        throw error instanceof AppError ? error : new AppError('Failed to fetch transaction', 500);
      }
    },
  },
  Mutation: {
    createTransaction: async (
      _: unknown,
      args: CreateTransactionArgs,
      { req }: GraphQLContext
    ): Promise<TransactionType> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        transactionInputSchema.parse(args);
        const transaction = new Transaction({ ...args, userId: user.id });
        await transaction.save();
        logger.info(`Transaction created by user ${user.id}: ${transaction.id}`);
        return {
          id: transaction.id,
          description: transaction.description,
          paymentType: transaction.paymentType,
          category: transaction.category,
          amount: transaction.amount,
          location: transaction.location,
          date: transaction.date,
          user: { id: user.id, username: user.username, email: user.email, transactions: [] },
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
      args: UpdateTransactionArgs,
      { req }: GraphQLContext
    ): Promise<TransactionType> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        updateTransactionInputSchema.parse(args);
        const transaction = await Transaction.findOneAndUpdate(
          { _id: args.id, userId: user.id },
          args,
          { new: true }
        );
        if (!transaction) throw new AppError('Transaction not found', 404);
        const owner = await User.findById(transaction.userId);
        if (!owner) throw new AppError('User not found', 404);
        logger.info(`Transaction updated by user ${user.id}: ${transaction.id}`);
        return {
          id: transaction.id,
          description: transaction.description,
          paymentType: transaction.paymentType,
          category: transaction.category,
          amount: transaction.amount,
          location: transaction.location,
          date: transaction.date,
          user: { id: owner.id, username: owner.username, email: owner.email, transactions: [] },
        };
      } catch (error: any) {
        logger.error('Update transaction error:', error);
        if (error instanceof z.ZodError) {
          throw new AppError(error.issues[0].message, 400);
        }
        throw error instanceof AppError ? error : new AppError('Failed to update transaction', 500);
      }
    },
    deleteTransaction: async (_: unknown, { id }: QueryContext, { req }: GraphQLContext): Promise<boolean> => {
      const user = req.user as IUser | undefined;
      if (!user) throw new AppError('Unauthorized', 401);
      try {
        const result = await Transaction.deleteOne({ _id: id, userId: user.id });
        if (result.deletedCount === 0) throw new AppError('Transaction not found', 404);
        logger.info(`Transaction deleted by user ${user.id}: ${id}`);
        return true;
      } catch (error: any) {
        logger.error('Delete transaction error:', error);
        throw error instanceof AppError ? error : new AppError('Failed to delete transaction', 500);
      }
    },
  },
  Transaction: {
    user: async (parent: TransactionType, _: unknown): Promise<any> => {
      try {
        const user = await User.findById(parent.user.id);
        if (!user) throw new AppError('User not found', 404);
        return { id: user.id, username: user.username, email: user.email, transactions: [] };
      } catch (error: any) {
        logger.error('Transaction user resolver error:', error);
        throw new AppError('Failed to fetch user for transaction', 500);
      }
    },
  },
};

export default transactionResolvers;