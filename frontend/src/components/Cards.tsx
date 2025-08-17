import { useQuery } from '@apollo/client';
import Card from './Card';
import { GET_TRANSACTIONS } from '../graphql/queries/transaction.query';
import { GET_AUTHENTICATED_USER, GET_USER_AND_TRANSACTIONS } from '../graphql/queries/user.query';
import type { Transaction } from '../types/transaction';
import type { AuthUser } from '../types/user';


const Cards = () => {
  const { data, loading, error } = useQuery<{ transactions: Transaction[] }>(GET_TRANSACTIONS);
  const { data: authUserData } = useQuery<{ authUser: AuthUser }>(GET_AUTHENTICATED_USER);

  const { data: userAndTransactions } = useQuery<{ user: { transactions: Transaction[] } }>(
    GET_USER_AND_TRANSACTIONS,
    {
      variables: {
        userId: authUserData?.authUser?._id || '',
      },
      skip: !authUserData?.authUser?._id,
    }
  );

  console.log('userAndTransactions:', userAndTransactions);
  console.log('cards:', data);

  if (error) {
    console.error('Error fetching transactions:', error);
    return <p>Error loading transaction history</p>;
  }

  if (loading) {
    return <p>Loading transaction history...</p>;
  }

  return (
    <div className='w-full px-10 min-h-[40vh]'>
      <p className='text-5xl font-bold text-center my-10'>History</p>
      <div className='w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 justify-start mb-20'>
        {data?.transactions?.map((transaction: Transaction) => (
          <Card
            key={transaction._id}
            transaction={transaction}
            authUser={authUserData?.authUser as AuthUser}
          />
        ))}
      </div>
      {!data?.transactions?.length && <p className='text-2xl font-bold text-center w-full'>No transaction history found.</p>}
    </div>
  );
};

export default Cards;