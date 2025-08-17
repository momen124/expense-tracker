import { useQuery } from '@apollo/client';
import Card from './Card';
import { GET_TRANSACTIONS } from '../graphql/queries/transaction.query';
import { useAuth } from '../context/AuthContext';
import type { Transaction } from '../types/transaction';

const Cards = () => {
  const { user } = useAuth();
  
  const { data, loading, error } = useQuery<{ transactions: Transaction[] }>(GET_TRANSACTIONS, {
    skip: !user, // Skip if no user
    errorPolicy: 'all',
  });

  if (!user) {
    return <p>Please log in to view transactions.</p>;
  }

  if (loading) {
    return (
      <div className='w-full px-10 min-h-[40vh] flex items-center justify-center'>
        <div className='text-center'>
          <div className='w-12 h-12 border-t-2 border-b-2 border-pink-500 rounded-full animate-spin mx-auto'></div>
          <p className='mt-4'>Loading transactions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    console.error('Error fetching transactions:', error);
    return (
      <div className='w-full px-10 min-h-[40vh] flex items-center justify-center'>
        <p className='text-red-500'>Error loading transactions. Please try refreshing the page.</p>
      </div>
    );
  }

  return (
    <div className='w-full px-10 min-h-[40vh]'>
      <p className='text-5xl font-bold text-center my-10'>History</p>
      <div className='w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 justify-start mb-20'>
        {data?.transactions?.map((transaction: Transaction) => (
          <Card
            key={transaction._id}
            transaction={transaction}
            authUser={user}
          />
        ))}
      </div>
      {(!data?.transactions || data.transactions.length === 0) && (
        <p className='text-2xl font-bold text-center w-full'>No transaction history found.</p>
      )}
    </div>
  );
};

export default Cards;