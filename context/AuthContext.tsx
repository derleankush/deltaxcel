
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state directly from localStorage to avoid flash of null state
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('deltaxcel_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const login = (email: string, role: 'admin' | 'student' | 'teacher', userData?: any) => {
    let newUser: User;
    
    if (userData) {
        // Fix: Spread userData to ensure all fields like assignedCourses, surname, etc. are preserved
        newUser = {
            ...userData,
            role: userData.role || role // Ensure role is set
        };
    } else {
        newUser = {
            id: Math.random().toString(36).substr(2, 9),
            name: email.split('@')[0],
            email,
            role
        };
    }

    setUser(newUser);
    localStorage.setItem('deltaxcel_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('deltaxcel_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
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
