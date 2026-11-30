import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  authenticateUser,
  registerCustomer,
  getStoredSessionUserId,
  clearSession,
  sanitizeUser,
} from '../services/authService';
import { useAppData } from './AppDataContext';
import { hasPermission } from '../config/permissions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { state } = useAppData();
  const [sessionUserId, setSessionUserId] = useState(() => getStoredSessionUserId());

  // Always resolve the active user live from AppDataContext so Admin permission edits apply immediately!
  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    const found = state.users.find((u) => u.id === sessionUserId);
    if (!found || !found.active) return null;
    return sanitizeUser(found);
  }, [sessionUserId, state.users]);

  const login = async ({ identifier, password, rememberMe = true }) => {
    const user = await authenticateUser({ identifier, password, rememberMe });
    setSessionUserId(user.id);
    return user;
  };

  const register = (payload) => {
    const user = registerCustomer(payload);
    setSessionUserId(user.id);
    return user;
  };

  const logout = () => {
    clearSession();
    setSessionUserId(null);
  };

  const checkPermission = (requiredPermissions) => {
    return hasPermission(currentUser, requiredPermissions);
  };

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isAuthenticated: Boolean(currentUser),
        login,
        register,
        logout,
        checkPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
