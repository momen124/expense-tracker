export interface Transaction {
  _id: string;
  description: string;
  paymentType: string;
  category: string;
  amount: number;
  location: string | null;
  date: string;
}

export interface TransactionStatistics {
  category: string;
  totalAmount: number;
}