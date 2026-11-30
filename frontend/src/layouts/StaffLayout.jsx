import React, { useMemo } from 'react';
import PortalLayout from './PortalLayout';
import { STAFF_NAV_ITEMS } from '../config/navigation';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/permissions';
import { DEPARTMENT_LABELS } from '../config/roles';

export default function StaffLayout() {
  const { user } = useAuth();

  const authorizedNavItems = useMemo(() => {
    return STAFF_NAV_ITEMS.filter((item) => hasPermission(user, item.permissions));
  }, [user]);

  const deptTitle = user?.department
    ? DEPARTMENT_LABELS[user.department] || `${user.department} Portal`
    : 'Staff Portal';

  return <PortalLayout portalLabel={deptTitle} navItems={authorizedNavItems} />;
}
