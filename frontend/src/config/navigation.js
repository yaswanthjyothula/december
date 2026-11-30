import { PERMISSIONS } from './permissions';

export const PUBLIC_NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Features', to: '/features' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Contact', to: '/contact' },
];

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', to: '/admin/dashboard', icon: 'LayoutDashboard' },
  { label: 'Shipments', to: '/admin/shipments', icon: 'Package' },
  { label: 'Delivery Requests', to: '/admin/requests', icon: 'Inbox' },
  { label: 'Customs Compliance', to: '/admin/customs', icon: 'ShieldCheck' },
  { label: 'Document Management', to: '/admin/documents', icon: 'FileText' },
  { label: 'HS Code Review', to: '/admin/hs-codes', icon: 'Tag' },
  { label: 'Sanctions Screening', to: '/admin/sanctions', icon: 'AlertTriangle' },
  { label: 'Logistics Management', to: '/admin/logistics', icon: 'Truck' },
  { label: 'Customer Management', to: '/admin/customers', icon: 'Building2' },
  { label: 'Staff Management', to: '/admin/staff', icon: 'Users' },
  { label: 'Department Management', to: '/admin/departments', icon: 'Network' },
  { label: 'Invoices & Billing', to: '/admin/billing', icon: 'Receipt' },
  { label: 'Reports & Analytics', to: '/admin/reports', icon: 'BarChart3' },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: 'History' },
  { label: 'Settings', to: '/admin/settings', icon: 'Settings' },
];

export const STAFF_NAV_ITEMS = [
  {
    label: 'Workspace Overview',
    to: '/staff/dashboard',
    icon: 'LayoutDashboard',
    permissions: [],
  },
  {
    label: 'Customs Compliance',
    to: '/staff/customs',
    icon: 'ShieldCheck',
    permissions: [
      PERMISSIONS.VIEW_ASSIGNED_SHIPMENTS,
      PERMISSIONS.VIEW_DOCUMENTS,
      PERMISSIONS.REVIEW_DOCUMENTS,
      PERMISSIONS.VIEW_DISCREPANCY_REPORTS,
      PERMISSIONS.REVIEW_HS_SUGGESTIONS,
      PERMISSIONS.VIEW_SANCTIONS_RESULTS,
      PERMISSIONS.SUBMIT_COMPLIANCE_REVIEW,
    ],
  },
  {
    label: 'Logistics & Deliveries',
    to: '/staff/logistics',
    icon: 'Truck',
    permissions: [PERMISSIONS.MANAGE_DELIVERIES, PERMISSIONS.UPDATE_DELIVERY_STATUS],
  },
  {
    label: 'Billing & Invoices',
    to: '/staff/billing',
    icon: 'Receipt',
    permissions: [PERMISSIONS.VIEW_CUSTOMER_BILLING, PERMISSIONS.MANAGE_INVOICES],
  },
  {
    label: 'Assigned Tasks',
    to: '/staff/tasks',
    icon: 'ClipboardList',
    permissions: [],
  },
  {
    label: 'My Profile & Access',
    to: '/staff/profile',
    icon: 'UserCog',
    permissions: [],
  },
];

export const CUSTOMER_NAV_ITEMS = [
  { label: 'My Dashboard', to: '/customer/dashboard', icon: 'LayoutDashboard' },
  { label: 'Request a Delivery', to: '/customer/request-delivery', icon: 'PlusCircle' },
  { label: 'My Requests', to: '/customer/requests', icon: 'Inbox' },
  { label: 'Track Shipment', to: '/customer/track', icon: 'MapPin' },
  { label: 'My Shipments', to: '/customer/shipments', icon: 'Package' },
  { label: 'My Invoices', to: '/customer/invoices', icon: 'Receipt' },
  { label: 'Payment History', to: '/customer/payments', icon: 'CreditCard' },
  { label: 'My Documents', to: '/customer/documents', icon: 'FileText' },
  { label: 'Profile & Settings', to: '/customer/profile', icon: 'User' },
  { label: 'Help & Support', to: '/customer/support', icon: 'LifeBuoy' },
];
