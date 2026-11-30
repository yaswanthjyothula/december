import { ROLES, DEPARTMENTS } from '../config/roles';
import { DEFAULT_DEPARTMENT_PERMISSIONS } from '../config/permissions';

const STORAGE_KEY = 'tradeguard_platform_state_v2';

export const INITIAL_STATE = {
  users: [
    {
      id: 'usr_admin',
      employeeId: 'ADM-001',
      name: 'System Administrator',
      email: 'admin@123',
      password: '12345',
      role: ROLES.ADMIN,
      department: null,
      jobTitle: 'Platform & Compliance Director',
      phone: '+1 (312) 555-0100',
      company: 'TradeGuard Operations',
      active: true,
      permissions: [],
      createdAt: '2026-11-30T00:00:00Z',
    },
  ],

  deliveryRequests: [],

  shipments: [],

  invoices: [],

  auditLogs: [],

  settings: {
    platformName: 'TradeGuard Enterprise',
    weightTolerancePercent: 0.5,
    hsConfidenceReviewThreshold: 0.85,
    sanctionsFuzzyThreshold: 70,
    demoModeEnabled: false,
    apiBridgeUrl: 'http://127.0.0.1:8000',
    complianceNotice:
      'TradeGuard Enterprise AI Compliance & Customs Operations System.',
  },
};

export function loadPlatformState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      return structuredClone(INITIAL_STATE);
    }
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(INITIAL_STATE),
      ...parsed,
    };
  } catch (err) {
    console.error('Failed to parse TradeGuard local state, resetting:', err);
    return structuredClone(INITIAL_STATE);
  }
}

export function savePlatformState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch (err) {
    console.error('Failed to persist TradeGuard local state:', err);
  }
}

export function resetPlatformState() {
  const fresh = structuredClone(INITIAL_STATE);
  savePlatformState(fresh);
  return fresh;
}
