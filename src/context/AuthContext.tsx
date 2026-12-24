import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AuthSession } from '../types/auth';
import { LoginOptions } from '../types/services';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isExpired: boolean;
  login: (usernameOrEmail: string, password: string, options?: LoginOptions) => Promise<User>;
  logout: () => Promise<void>;
  triggerSessionExpiry: () => void;
  checkSessionValidity: () => boolean;
  clearExpiryNotice: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExpired, setIsExpired] = useState(false);

  // Initialize session state on launch
  useEffect(() => {
    const existingSession = authService.getCurrentSession();
    if (existingSession) {
      setUser(existingSession.user);
      setSession(existingSession);
    } else {
      setUser(null);
      setSession(null);
    }
    setIsLoading(false);
  }, []);

  // Check validity periodically (every 10 seconds)
  const checkSessionValidity = useCallback((): boolean => {
    const valid = authService.validateSession();
    if (!valid && user) {
      // Session has just expired
      setUser(null);
      setSession(null);
      setIsExpired(true);
      return false;
    }
    return valid;
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (user) {
        checkSessionValidity();
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [user, checkSessionValidity]);

  const login = async (
    usernameOrEmail: string,
    password: string,
    options?: LoginOptions
  ): Promise<User> => {
    setIsLoading(true);
    setIsExpired(false);
    try {
      const loggedUser = await authService.login(usernameOrEmail, password, options);
      const activeSession = authService.getCurrentSession();
      setUser(loggedUser);
      setSession(activeSession);
      return loggedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setSession(null);
      setIsExpired(false);
    } finally {
      setIsLoading(false);
    }
  };

  const triggerSessionExpiry = () => {
    authService.expireSessionNow();
    setUser(null);
    setSession(null);
    setIsExpired(true);
  };

  const clearExpiryNotice = () => {
    setIsExpired(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated: !!user,
        isLoading,
        isExpired,
        login,
        logout,
        triggerSessionExpiry,
        checkSessionValidity,
        clearExpiryNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
