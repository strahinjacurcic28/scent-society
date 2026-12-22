
import { isAxiosError } from 'axios';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  authApi,
  type AuthUser,
  type LoginData,
  type RegisterData,
} from '../api/auth.api';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
        try {
            await authApi.getCsrfToken();

            try {
            const currentUser = await authApi.getMe();
            setUser(currentUser);
            } catch (error) {
            if (
                !isAxiosError(error) ||
                error.response?.status !== 401
            ) {
                throw error;
            }

            await authApi.refresh();

            const currentUser = await authApi.getMe();
            setUser(currentUser);
            }
        } catch {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
        };

    initializeAuth();
  }, []);

  const login = async (data: LoginData) => {
    const result = await authApi.login(data);
    setUser(result.user);
  };

  const register = async (data: RegisterData) => {
    await authApi.register(data);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
