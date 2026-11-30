import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import UnauthorizedPage from './UnauthorizedPage';

export default function ProtectedRoute({
  allowedRoles = [],
  requiredPermissions = [],
  children,
}) {
  const { user, isAuthenticated, checkPermission } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <UnauthorizedPage
        reason={`This route is restricted to ${allowedRoles.join(' or ')} accounts.`}
      />
    );
  }

  if (requiredPermissions.length > 0 && !checkPermission(requiredPermissions)) {
    return (
      <UnauthorizedPage
        reason="Your administrator has not enabled the permissions required for this module."
      />
    );
  }

  return children;
}
