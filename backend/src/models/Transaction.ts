import mongoose, { Schema, model, Document, Types } from 'mongoose';

export interface ITransaction extends Document {
  userId: Types.ObjectId;
  _id: string;
  description: string;
  paymentType: string;
  category: string;
  amount: number;
  location?: string;
  date: string;
}

const transactionSchema: Schema = new Schema<ITransaction>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  paymentType: { type: String, required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  location: { type: String },
  date: { type: String, required: true },
});

export default model<ITransaction>('Transaction', transactionSchema);