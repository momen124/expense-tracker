import { FaLocationDot, FaSackDollar } from 'react-icons/fa6';
import { BsCardText } from 'react-icons/bs';
import { MdOutlinePayments } from 'react-icons/md';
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
  saving: 'bg-gradient-to-br from-green-500 to-green-300',
  expense: 'bg-gradient-to-br from-pink-500 to-pink-300',
  investment: 'bg-gradient-to-br from-blue-500 to-blue-300',
};

interface CardProps {
  transaction: Transaction;
  authUser: AuthUser;
}

const Card = ({ transaction, authUser }: CardProps) => {
  const { category, amount, location, date, paymentType, description, _id } = transaction;
  const cardClass = categoryColorMap[category] || 'bg-gradient-to-br from-gray-500 to-gray-300';

  const [deleteTransaction, { loading }] = useMutation(DELETE_TRANSACTION, {
    refetchQueries: ['GetTransactions', 'GetTransactionStatistics'],
    onCompleted: () => {
      toast.success('Transaction deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting transaction:', error);
      toast.error('Failed to delete transaction');
    },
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
    <div
      className={`rounded-xl p-5 ${cardClass} shadow-md hover:shadow-lg transition-shadow duration-300`}
    >
      <div className="flex flex-col gap-4 text-white">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{capitalizedCategory}</h2>
          <div className="flex items-center gap-3">
            {!loading ? (
              <FaTrash
                className="cursor-pointer hover:text-red-200 transition-colors"
                onClick={handleDelete}
              />
            ) : (
              <div className="w-4 h-4 border-t-2 border-b-2 border-white rounded-full animate-spin" />
            )}
            <Link to={`/transaction/${_id}`}>
              <HiPencilAlt className="cursor-pointer hover:text-blue-200 transition-colors" size={20} />
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="flex items-center gap-2">
            <BsCardText className="text-gray-100" />
            <span className="font-medium">Description:</span> {capitalizedDescription}
          </p>
          <p className="flex items-center gap-2">
            <MdOutlinePayments className="text-gray-100" />
            <span className="font-medium">Payment Type:</span> {capitalizedPaymentType}
          </p>
          <p className="flex items-center gap-2">
            <FaSackDollar className="text-gray-100" />
            <span className="font-medium">Amount:</span> ${amount.toFixed(2)}
          </p>
          <p className="flex items-center gap-2">
            <FaLocationDot className="text-gray-100" />
            <span className="font-medium">Location:</span> {location || 'N/A'}
          </p>
        </div>
        <div className="flex justify-between items-center">
          <p className="text-xs font-medium text-gray-100">{formattedDate}</p>
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold text-white">
              {authUser.username.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;