import React from 'react';
import PortalLayout from './PortalLayout';
import { ADMIN_NAV_ITEMS } from '../config/navigation';

export default function AdminLayout() {
  return <PortalLayout portalLabel="Admin Control" navItems={ADMIN_NAV_ITEMS} />;
}
