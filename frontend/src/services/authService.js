import { ROLES, ROLE_HOME_ROUTES } from '../config/roles';
import { loadPlatformState, savePlatformState } from './mockDataService';
import { loginApi } from '../api';

const SESSION_KEY = 'tradeguard_session_user_id_v2';

export const DEMO_ACCOUNTS = [];

export async function authenticateUser({ identifier, password, rememberMe = true }) {
  const normalized = (identifier || '').trim().toLowerCase();

  if (!normalized || !password) {
    throw new Error('Please enter your user ID/email and password.');
  }

  // 1. Real-time sync: Authenticate with backend API
  try {
    const res = await loginApi(identifier.trim(), password, rememberMe);
    if (res?.user) {
      persistSessionUser(res.user.id, rememberMe);
      return sanitizeUser(res.user);
    }
  } catch (apiErr) {
    if (apiErr.response?.data?.detail) {
      throw new Error(apiErr.response.data.detail);
    }
    // Fall back to offline local state if network is unavailable
  }

  // 2. Offline fallback
  const state = loadPlatformState();
  const user = state.users.find(
    (u) =>
      u.email.toLowerCase() === normalized ||
      (u.employeeId && u.employeeId.toLowerCase() === normalized) ||
      u.id === normalized
  );

  if (!user || user.password !== password) {
    throw new Error('Invalid user ID/email or password.');
  }

  if (!user.active) {
    throw new Error('This account has been deactivated by an administrator.');
  }

  persistSessionUser(user.id, rememberMe);
  return sanitizeUser(user);
}

export function registerCustomer() {
  throw new Error('Self-registration is currently restricted. Please contact your System Administrator to provision your account.');
}

export function persistSessionUser(userId, rememberMe = true) {
  try {
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, userId);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, userId);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch (err) {
    console.error('Session persistence error:', err);
  }
}

export function getStoredSessionUserId() {
  try {
    return localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { password: _omitted, ...safeUser } = user;
  return safeUser;
}

export function getRedirectPathForRole(role) {
  return ROLE_HOME_ROUTES[role] || '/';
}
