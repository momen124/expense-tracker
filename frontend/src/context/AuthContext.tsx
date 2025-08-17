import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_AUTHENTICATED_USER } from '../graphql/queries/user.query';

interface AuthUser {
  _id: string;
  username: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  refetchUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  
  const { data, loading, refetch } = useQuery(GET_AUTHENTICATED_USER, {
    errorPolicy: 'ignore', // Don't crash on auth errors
    notifyOnNetworkStatusChange: true,
  });

  useEffect(() => {
    if (data?.authUser) {
      setUser(data.authUser);
    } else {
      setUser(null);
    }
  }, [data]);

  const refetchUser = () => {
    refetch();
  };

  return (
    <AuthContext.Provider value={{ user, loading, refetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};