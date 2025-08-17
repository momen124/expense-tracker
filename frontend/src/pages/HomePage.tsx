import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import Cards from '../components/Cards';
import TransactionForm from '../components/TransactionForm';
import { MdLogout } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import { LOGOUT } from '../graphql/mutations/user.mutation';
import { GET_TRANSACTION_STATISTICS } from '../graphql/queries/transaction.query';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TransactionStatistics } from '../types/transaction';

ChartJS.register(ArcElement, Tooltip, Legend);

const HomePage = () => {
  const { user, refetchUser } = useAuth();
  const navigate = useNavigate();
  
  const { data: statsData, error: statsError } = useQuery<{ categoryStats: TransactionStatistics[] }>(
    GET_TRANSACTION_STATISTICS,
    {
      skip: !user, // Skip query if no user
      errorPolicy: 'all',
    }
  );

  const [logout, { loading: logoutLoading, client }] = useMutation(LOGOUT, {
    onCompleted: () => {
      client.resetStore();
      refetchUser();
      navigate('/login');
      toast.success('Logged out successfully');
    },
    onError: (error) => {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  });

  const [chartData, setChartData] = useState({
    labels: [] as string[],
    datasets: [
      {
        label: '$',
        data: [] as number[],
        backgroundColor: [] as string[],
        borderColor: [] as string[],
        borderWidth: 1,
        borderRadius: 30,
        spacing: 10,
        cutout: 130,
      },
    ],
  });

  useEffect(() => {
    if (statsError) {
      console.error('Stats error:', statsError);
      return;
    }
    
    if (statsData?.categoryStats && statsData.categoryStats.length > 0) {
      const categories = statsData.categoryStats.map((stat) => stat.category);
      const totalAmounts = statsData.categoryStats.map((stat) => stat.totalAmount);

      const backgroundColors: string[] = [];
      const borderColors: string[] = [];

      categories.forEach((category) => {
        if (category === 'saving') {
          backgroundColors.push('rgba(75, 192, 192)');
          borderColors.push('rgba(75, 192, 192)');
        } else if (category === 'expense') {
          backgroundColors.push('rgba(255, 99, 132)');
          borderColors.push('rgba(255, 99, 132)');
        } else if (category === 'investment') {
          backgroundColors.push('rgba(54, 162, 235)');
          borderColors.push('rgba(54, 162, 235)');
        }
      });

      setChartData((prev) => ({
        labels: categories,
        datasets: [
          {
            ...prev.datasets[0],
            data: totalAmounts,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
          },
        ],
      }));
    }
  }, [statsData, statsError]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error: any) {
      console.error('Error logging out:', error);
      toast.error('Logout failed');
    }
  };

  if (!user) {
    return null; // This shouldn't happen due to ProtectedRoute, but just in case
  }

  return (
    <div className='flex flex-col gap-6 items-center max-w-7xl mx-auto z-20 relative justify-center'>
      <div className='flex items-center'>
        <p className='md:text-4xl text-2xl lg:text-4xl font-bold text-center relative z-50 mb-4 mr-4 bg-gradient-to-r from-pink-600 via-indigo-500 to-pink-400 inline-block text-transparent bg-clip-text'>
          Spend wisely, track wisely
        </p>
        
        <div className='flex items-center gap-2'>
          <span className='text-sm text-gray-600'>Welcome, {user.username}!</span>
          
          {!logoutLoading && (
            <MdLogout 
              className='w-5 h-5 cursor-pointer hover:text-red-500 transition-colors' 
              onClick={handleLogout} 
            />
          )}
          {logoutLoading && (
            <div className='w-5 h-5 border-t-2 border-b-2 rounded-full animate-spin'></div>
          )}
        </div>
      </div>
      
      <div className='flex flex-wrap w-full justify-center items-center gap-6'>
        {statsData?.categoryStats && statsData.categoryStats.length > 0 && (
          <div className='h-[330px] w-[330px] md:h-[360px] md:w-[360px]'>
            <Doughnut data={chartData} />
          </div>
        )}
        <TransactionForm />
      </div>
      
      <Cards />
    </div>
  );
};

export default HomePage;