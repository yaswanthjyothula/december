import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AppDataProvider } from './context/AppDataContext';
import { AuthProvider } from './context/AuthContext';
import { ROLES } from './config/roles';
import { PERMISSIONS } from './config/permissions';
import ProtectedRoute from './components/common/ProtectedRoute';
import UnauthorizedPage from './components/common/UnauthorizedPage';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import StaffLayout from './layouts/StaffLayout';
import CustomerLayout from './layouts/CustomerLayout';

// Public & Auth Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ServicesPage from './pages/public/ServicesPage';
import FeaturesPage from './pages/public/FeaturesPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import ContactPage from './pages/public/ContactPage';
import PublicRequestPage from './pages/public/PublicRequestPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin Portal Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminShipments from './pages/admin/AdminShipments';
import AdminRequests from './pages/admin/AdminRequests';
import {
  AdminCustomsPage,
  AdminDocumentsPage,
  AdminHSCodesPage,
  AdminSanctionsPage,
} from './pages/admin/AdminCompliancePages';
import AdminLogistics from './pages/admin/AdminLogistics';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminStaff from './pages/admin/AdminStaff';
import AdminDepartments from './pages/admin/AdminDepartments';
import AdminBilling from './pages/admin/AdminBilling';
import AdminReports from './pages/admin/AdminReports';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminSettings from './pages/admin/AdminSettings';

// Staff Portal Pages
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffCustoms from './pages/staff/StaffCustoms';
import StaffLogistics from './pages/staff/StaffLogistics';
import StaffBilling from './pages/staff/StaffBilling';
import StaffTasks from './pages/staff/StaffTasks';
import StaffProfile from './pages/staff/StaffProfile';

// Customer Portal Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import RequestDeliveryPage from './pages/customer/RequestDeliveryPage';
import MyRequestsPage from './pages/customer/MyRequestsPage';
import TrackShipmentPage from './pages/customer/TrackShipmentPage';
import MyShipmentsPage from './pages/customer/MyShipmentsPage';
import MyInvoicesPage from './pages/customer/MyInvoicesPage';
import PaymentHistoryPage from './pages/customer/PaymentHistoryPage';
import MyDocumentsPage from './pages/customer/MyDocumentsPage';
import CustomerProfilePage from './pages/customer/CustomerProfilePage';
import SupportPage from './pages/customer/SupportPage';

export default function App() {
  return (
    <AppDataProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/request-delivery" element={<PublicRequestPage />} />
            </Route>

            {/* Common Login & Registration */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Admin Portal (Strict ADMIN Role Guard) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="shipments" element={<AdminShipments />} />
              <Route path="requests" element={<AdminRequests />} />
              <Route path="customs" element={<AdminCustomsPage />} />
              <Route path="documents" element={<AdminDocumentsPage />} />
              <Route path="hs-codes" element={<AdminHSCodesPage />} />
              <Route path="sanctions" element={<AdminSanctionsPage />} />
              <Route path="logistics" element={<AdminLogistics />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="staff" element={<AdminStaff />} />
              <Route path="departments" element={<AdminDepartments />} />
              <Route path="billing" element={<AdminBilling />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="audit-logs" element={<AdminAuditLogs />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* Staff Portal (Strict STAFF Role Guard + Dynamic Permission Guards) */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={[ROLES.STAFF]}>
                  <StaffLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/staff/dashboard" replace />} />
              <Route path="dashboard" element={<StaffDashboard />} />
              <Route
                path="customs"
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.STAFF]}
                    requiredPermissions={[
                      PERMISSIONS.VIEW_ASSIGNED_SHIPMENTS,
                      PERMISSIONS.VIEW_DOCUMENTS,
                      PERMISSIONS.REVIEW_DOCUMENTS,
                      PERMISSIONS.VIEW_DISCREPANCY_REPORTS,
                      PERMISSIONS.REVIEW_HS_SUGGESTIONS,
                      PERMISSIONS.VIEW_SANCTIONS_RESULTS,
                      PERMISSIONS.SUBMIT_COMPLIANCE_REVIEW,
                    ]}
                  >
                    <StaffCustoms />
                  </ProtectedRoute>
                }
              />
              <Route
                path="logistics"
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.STAFF]}
                    requiredPermissions={[
                      PERMISSIONS.MANAGE_DELIVERIES,
                      PERMISSIONS.UPDATE_DELIVERY_STATUS,
                    ]}
                  >
                    <StaffLogistics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="billing"
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.STAFF]}
                    requiredPermissions={[
                      PERMISSIONS.VIEW_CUSTOMER_BILLING,
                      PERMISSIONS.MANAGE_INVOICES,
                    ]}
                  >
                    <StaffBilling />
                  </ProtectedRoute>
                }
              />
              <Route path="tasks" element={<StaffTasks />} />
              <Route path="profile" element={<StaffProfile />} />
            </Route>

            {/* Customer Portal (Strict CUSTOMER Role Guard + Customer Record Isolation) */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
                  <CustomerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/customer/dashboard" replace />} />
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="request-delivery" element={<RequestDeliveryPage />} />
              <Route path="requests" element={<MyRequestsPage />} />
              <Route path="track" element={<TrackShipmentPage />} />
              <Route path="shipments" element={<MyShipmentsPage />} />
              <Route path="invoices" element={<MyInvoicesPage />} />
              <Route path="payments" element={<PaymentHistoryPage />} />
              <Route path="documents" element={<MyDocumentsPage />} />
              <Route path="profile" element={<CustomerProfilePage />} />
              <Route path="support" element={<SupportPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppDataProvider>
  );
}
