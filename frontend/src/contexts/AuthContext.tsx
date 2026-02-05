import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AdminCredentials } from '@/types/progress';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  updateCredentials: (newCredentials: AdminCredentials) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_CREDENTIALS: AdminCredentials = {
  username: 'admin',
  password: 'admin123'
};

const STORAGE_KEY = 'pms_admin_credentials';
const SESSION_KEY = 'pms_session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check for existing session
    const session = sessionStorage.getItem(SESSION_KEY);
    if (session === 'active') {
      setIsAuthenticated(true);
    }

    // Initialize default credentials if not set
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CREDENTIALS));
    }
  }, []);

  const getCredentials = (): AdminCredentials => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_CREDENTIALS;
  };

  const login = (username: string, password: string): boolean => {
    const credentials = getCredentials();
    if (username === credentials.username && password === credentials.password) {
      setIsAuthenticated(true);
      sessionStorage.setItem(SESSION_KEY, 'active');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(SESSION_KEY);
  };

  const updateCredentials = (newCredentials: AdminCredentials) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newCredentials));
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, updateCredentials }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
