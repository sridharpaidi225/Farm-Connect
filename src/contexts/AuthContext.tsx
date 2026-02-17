import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types/vehicle';

interface AuthContextType {
  user: User | null;
  login: (identifier: string, password: string) => boolean;
  register: (data: Omit<User, 'id'> & { password: string }) => boolean;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);
const USERS_KEY = 'krushirent_users';
const SESSION_KEY = 'krushirent_session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) setUser(JSON.parse(session));
    setIsLoading(false);
  }, []);

  const getUsers = (): (User & { password: string })[] => {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  };

  const register = (data: Omit<User, 'id'> & { password: string }): boolean => {
    const users = getUsers();
    if (users.find(u => u.email === data.email || u.phone === data.phone)) return false;
    const newUser = { ...data, id: `user-${Date.now()}` };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password: _, ...safe } = newUser;
    setUser(safe);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
    return true;
  };

  const login = (identifier: string, password: string): boolean => {
    const found = getUsers().find(
      u => (u.email === identifier || u.phone === identifier) && u.password === password
    );
    if (!found) return false;
    const { password: _, ...safe } = found;
    setUser(safe);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
    return true;
  };

  const logout = () => { setUser(null); localStorage.removeItem(SESSION_KEY); };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
