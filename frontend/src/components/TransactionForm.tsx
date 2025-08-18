import React from 'react';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
import { CREATE_TRANSACTION } from '../graphql/mutations/transaction.mutation';

const TransactionForm = () => {
  const [createTransaction, { loading }] = useMutation(CREATE_TRANSACTION, {
    refetchQueries: ['GetTransactions', 'GetTransactionStatistics'],
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    try {
      await createTransaction({
        variables: {
          description: formData.get('description') as string,
          paymentType: formData.get('paymentType') as string,
          category: formData.get('category') as string,
          amount: parseFloat(formData.get('amount') as string),
          location: formData.get('location') as string,
          date: formData.get('date') as string,
        },
      });

      form.reset();
      toast.success('Transaction created successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <form
      className="w-full max-w-lg flex flex-col gap-6 p-6 bg-white rounded-xl shadow-lg"
      onSubmit={handleSubmit}
    >
      {/* Heading */}
      <h2 className="text-2xl font-semibold text-gray-800">Add New Transaction</h2>

      {/* TRANSACTION */}
      <div className="flex flex-col">
        <label
          className="block text-sm font-medium text-gray-700 mb-1"
          htmlFor="description"
        >
          Transaction
        </label>
        <input
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 bg-gray-50 text-gray-800 placeholder-gray-400"
          id="description"
          name="description"
          type="text"
          required
          placeholder="e.g., Rent, Groceries, Salary"
        />
      </div>

      {/* PAYMENT TYPE & CATEGORY & AMOUNT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Payment Type */}
        <div className="flex flex-col">
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="paymentType"
          >
            Payment Type
          </label>
          <div className="relative">
            <select
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 bg-gray-50 text-gray-800 appearance-none"
              id="paymentType"
              name="paymentType"
              required
            >
              <option value="card">Card</option>
              <option value="cash">Cash</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M10 12l-5-5h10l-5 5z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Category */}
        <div className="flex flex-col">
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="category"
          >
            Category
          </label>
          <div className="relative">
            <select
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 bg-gray-50 text-gray-800 appearance-none"
              id="category"
              name="category"
              required
            >
              <option value="saving">Saving</option>
              <option value="expense">Expense</option>
              <option value="investment">Investment</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M10 12l-5-5h10l-5 5z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Amount */}
        <div className="flex flex-col">
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="amount"
          >
            Amount ($)
          </label>
          <input
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 bg-gray-50 text-gray-800 placeholder-gray-400"
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="e.g., 150.00"
          />
        </div>
      </div>

      {/* LOCATION & DATE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Location */}
        <div className="flex flex-col">
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="location"
          >
            Location
          </label>
          <input
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 bg-gray-50 text-gray-800 placeholder-gray-400"
            id="location"
            name="location"
            type="text"
            placeholder="e.g., New York"
          />
        </div>

        {/* Date */}
        <div className="flex flex-col">
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="date"
          >
            Date
          </label>
          <input
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 bg-gray-50 text-gray-800"
            type="date"
            name="date"
            id="date"
            required
          />
        </div>
      </div>

      {/* SUBMIT BUTTON */}
      <button
        className="w-full py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        type="submit"
        disabled={loading}
      >
        {loading ? 'Adding...' : 'Add Transaction'}
      </button>
    </form>
  );
};

export default TransactionForm;