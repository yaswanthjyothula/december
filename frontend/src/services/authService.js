import { ROLES, ROLE_HOME_ROUTES } from '../config/roles';
import { loadPlatformState, savePlatformState } from './mockDataService';

const SESSION_KEY = 'tradeguard_session_user_id_v1';

export const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@tradeguard.demo', password: 'Admin123!', role: ROLES.ADMIN },
  { label: 'Customs Staff', email: 'customs@tradeguard.demo', password: 'Customs123!', role: ROLES.STAFF },
  { label: 'Logistics Staff', email: 'logistics@tradeguard.demo', password: 'Logistics123!', role: ROLES.STAFF },
  { label: 'Billing Staff', email: 'billing@tradeguard.demo', password: 'Billing123!', role: ROLES.STAFF },
  { label: 'Customer', email: 'customer@tradeguard.demo', password: 'Customer123!', role: ROLES.CUSTOMER },
];

export function authenticateUser({ identifier, password, rememberMe = true }) {
  const state = loadPlatformState();
  const normalized = (identifier || '').trim().toLowerCase();

  if (!normalized || !password) {
    throw new Error('Please enter your email or employee ID and password.');
  }

  const user = state.users.find(
    (u) =>
      u.email.toLowerCase() === normalized ||
      (u.employeeId && u.employeeId.toLowerCase() === normalized)
  );

  if (!user || user.password !== password) {
    throw new Error('Invalid email/employee ID or password.');
  }

  if (!user.active) {
    throw new Error('This account has been deactivated by an administrator.');
  }

  persistSessionUser(user.id, rememberMe);
  return sanitizeUser(user);
}

export function registerCustomer({ name, email, password, phone, company }) {
  const state = loadPlatformState();
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (!name?.trim() || !normalizedEmail || !password) {
    throw new Error('Full name, email address, and password are required.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const newUser = {
    id: `usr_cust_${Date.now().toString(36)}`,
    employeeId: null,
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: ROLES.CUSTOMER,
    department: null,
    jobTitle: 'Customer Account',
    phone: (phone || '').trim(),
    company: (company || '').trim() || 'Independent Shipper',
    address: '',
    active: true,
    permissions: [],
    createdAt: new Date().toISOString(),
  };

  state.users.push(newUser);
  state.auditLogs.unshift({
    id: `aud_${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor: newUser.name,
    role: ROLES.CUSTOMER,
    category: 'AUTH',
    entityId: newUser.id,
    action: 'CUSTOMER_REGISTERED',
    description: `New customer account registered (${newUser.email}).`,
  });
  savePlatformState(state);
  persistSessionUser(newUser.id, true);
  return sanitizeUser(newUser);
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
