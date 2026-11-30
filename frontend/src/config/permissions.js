import { ROLES, DEPARTMENTS } from './roles';

export const PERMISSIONS = {
  VIEW_ASSIGNED_SHIPMENTS: 'view_assigned_shipments',
  VIEW_DOCUMENTS: 'view_documents',
  REVIEW_DOCUMENTS: 'review_documents',
  VIEW_DISCREPANCY_REPORTS: 'view_discrepancy_reports',
  REVIEW_HS_SUGGESTIONS: 'review_hs_suggestions',
  VIEW_SANCTIONS_RESULTS: 'view_sanctions_results',
  SUBMIT_COMPLIANCE_REVIEW: 'submit_compliance_review',
  MANAGE_DELIVERIES: 'manage_deliveries',
  UPDATE_DELIVERY_STATUS: 'update_delivery_status',
  VIEW_CUSTOMER_BILLING: 'view_customer_billing',
  MANAGE_INVOICES: 'manage_invoices',
  ACCESS_STAFF_MANAGEMENT: 'access_staff_management',
  ACCESS_SYSTEM_SETTINGS: 'access_system_settings',
};

export const PERMISSION_DEFINITIONS = [
  {
    key: PERMISSIONS.VIEW_ASSIGNED_SHIPMENTS,
    label: 'View assigned shipments',
    description: 'View shipment dossiers assigned to the employee.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.VIEW_DOCUMENTS,
    label: 'View documents',
    description: 'Access Commercial Invoices, Packing Lists, and Bills of Lading.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.REVIEW_DOCUMENTS,
    label: 'Review & upload documents',
    description: 'Upload shipping files and run AI extraction workflows.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.VIEW_DISCREPANCY_REPORTS,
    label: 'View discrepancy reports',
    description: 'Inspect automated cross-document weight, quantity, and party variances.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.REVIEW_HS_SUGGESTIONS,
    label: 'Review HS suggestions',
    description: 'Inspect and confirm AI-assisted tariff classification candidates.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.VIEW_SANCTIONS_RESULTS,
    label: 'View sanctions results',
    description: 'Review entity screening alerts against configured reference data.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.SUBMIT_COMPLIANCE_REVIEW,
    label: 'Submit compliance review',
    description: 'Record compliance determinations and prepare declaration demo files.',
    category: 'Customs',
  },
  {
    key: PERMISSIONS.MANAGE_DELIVERIES,
    label: 'View & manage deliveries',
    description: 'View assigned pickups, carrier schedules, and route instructions.',
    category: 'Logistics',
  },
  {
    key: PERMISSIONS.UPDATE_DELIVERY_STATUS,
    label: 'Update delivery milestones',
    description: 'Update transit statuses, carrier notes, and mark deliveries complete.',
    category: 'Logistics',
  },
  {
    key: PERMISSIONS.VIEW_CUSTOMER_BILLING,
    label: 'View customer billing',
    description: 'Inspect authorized customer billing accounts and invoice requests.',
    category: 'Billing',
  },
  {
    key: PERMISSIONS.MANAGE_INVOICES,
    label: 'Prepare & issue invoices',
    description: 'Create draft invoices, issue official statements, and update payments.',
    category: 'Billing',
  },
  {
    key: PERMISSIONS.ACCESS_STAFF_MANAGEMENT,
    label: 'Access staff management',
    description: 'Restricted administrative permission to manage employee roles.',
    category: 'Administration',
  },
  {
    key: PERMISSIONS.ACCESS_SYSTEM_SETTINGS,
    label: 'Access system settings',
    description: 'Restricted administrative permission to configure platform settings.',
    category: 'Administration',
  },
];

export const DEFAULT_DEPARTMENT_PERMISSIONS = {
  [DEPARTMENTS.CUSTOMS]: [
    PERMISSIONS.VIEW_ASSIGNED_SHIPMENTS,
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.REVIEW_DOCUMENTS,
    PERMISSIONS.VIEW_DISCREPANCY_REPORTS,
    PERMISSIONS.REVIEW_HS_SUGGESTIONS,
    PERMISSIONS.VIEW_SANCTIONS_RESULTS,
    PERMISSIONS.SUBMIT_COMPLIANCE_REVIEW,
  ],
  [DEPARTMENTS.LOGISTICS]: [
    PERMISSIONS.MANAGE_DELIVERIES,
    PERMISSIONS.UPDATE_DELIVERY_STATUS,
  ],
  [DEPARTMENTS.BILLING]: [
    PERMISSIONS.VIEW_CUSTOMER_BILLING,
    PERMISSIONS.MANAGE_INVOICES,
  ],
};

export const hasPermission = (user, requiredPermissions) => {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (!requiredPermissions || requiredPermissions.length === 0) return true;
  const userPerms = Array.isArray(user.permissions) ? user.permissions : [];
  return requiredPermissions.some((perm) => userPerms.includes(perm));
};

export const hasAllPermissions = (user, requiredPermissions) => {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (!requiredPermissions || requiredPermissions.length === 0) return true;
  const userPerms = Array.isArray(user.permissions) ? user.permissions : [];
  return requiredPermissions.every((perm) => userPerms.includes(perm));
};
