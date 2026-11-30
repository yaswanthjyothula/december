export const ROLES = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  CUSTOMER: 'CUSTOMER',
};

export const DEPARTMENTS = {
  CUSTOMS: 'CUSTOMS',
  LOGISTICS: 'LOGISTICS',
  BILLING: 'BILLING',
};

export const DEPARTMENT_LABELS = {
  [DEPARTMENTS.CUSTOMS]: 'Customs & Trade Compliance',
  [DEPARTMENTS.LOGISTICS]: 'Logistics & Fleet Operations',
  [DEPARTMENTS.BILLING]: 'Billing & Trade Finance',
};

export const ROLE_HOME_ROUTES = {
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.STAFF]: '/staff/dashboard',
  [ROLES.CUSTOMER]: '/customer/dashboard',
};

export const SHIPMENT_TIMELINE_STEPS = [
  'Request Submitted',
  'Under Review',
  'Quotation Prepared',
  'Awaiting Customer Confirmation',
  'Approved',
  'Pickup Scheduled',
  'Picked Up',
  'In Transit',
  'Customs Processing',
  'Out for Delivery',
  'Delivered',
];
