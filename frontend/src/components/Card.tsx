import { FaLocationDot } from 'react-icons/fa6';
import { BsCardText } from 'react-icons/bs';
import { MdOutlinePayments } from 'react-icons/md';
import { FaSackDollar } from 'react-icons/fa6';
import { FaTrash } from 'react-icons/fa';
import { HiPencilAlt } from 'react-icons/hi';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
import { DELETE_TRANSACTION } from '../graphql/mutations/transaction.mutation';
import type { Transaction } from '../types/transaction';
import type { AuthUser } from '../types/user';

const categoryColorMap: { [key: string]: string } = {
  saving: 'from-green-700 to-green-400',
  expense: 'from-pink-800 to-pink-600',
  investment: 'from-blue-700 to-blue-400',
};

interface CardProps {
  transaction: Transaction;
  authUser: AuthUser;
}

const Card = ({ transaction, authUser }: CardProps) => {
  const { category, amount, location, date, paymentType, description, _id } = transaction;
  const cardClass = categoryColorMap[category] || 'from-gray-700 to-gray-400';
  
  const [deleteTransaction, { loading }] = useMutation(DELETE_TRANSACTION, {
    refetchQueries: ['GetTransactions', 'GetTransactionStatistics'],
    onCompleted: () => {
      toast.success('Transaction deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting transaction:', error);
      toast.error('Failed to delete transaction');
    }
  });

  const capitalizedDescription = description[0]?.toUpperCase() + description.slice(1);
  const capitalizedCategory = category[0]?.toUpperCase() + category.slice(1);
  const capitalizedPaymentType = paymentType[0]?.toUpperCase() + paymentType.slice(1);

  const formattedDate = formatDate(date);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await deleteTransaction({ variables: { _id } });
      } catch (error) {
        // Error handled by onError callback
      }
    }
  };

  return (
    <div className={`rounded-md p-4 bg-gradient-to-br ${cardClass}`}>
      <div className='flex flex-col gap-3'>
        <div className='flex flex-row items-center justify-between'>
          <h2 className='text-lg font-bold text-white'>{capitalizedCategory}</h2>
          <div className='flex items-center gap-2'>
            {!loading && (
              <FaTrash 
                className='cursor-pointer hover:text-red-300 transition-colors' 
                onClick={handleDelete} 
              />
            )}
            {loading && (
              <div className='w-4 h-4 border-t-2 border-b-2 rounded-full animate-spin'></div>
            )}
            <Link to={`/transaction/${_id}`}>
              <HiPencilAlt className='cursor-pointer hover:text-blue-300 transition-colors' size={20} />
            </Link>
          </div>
        </div>
        <p className='text-white flex items-center gap-1'>
          <BsCardText />
          Description: {capitalizedDescription}
        </p>
        <p className='text-white flex items-center gap-1'>
          <MdOutlinePayments />
          Payment Type: {capitalizedPaymentType}
        </p>
        <p className='text-white flex items-center gap-1'>
          <FaSackDollar />
          Amount: ${amount}
        </p>
        <p className='text-white flex items-center gap-1'>
          <FaLocationDot />
          Location: {location || 'N/A'}
        </p>
        <div className='flex justify-between items-center'>
          <p className='text-xs text-black font-bold'>{formattedDate}</p>
          <div className='w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center'>
            <span className='text-sm font-bold text-gray-700'>
              {authUser.username.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;