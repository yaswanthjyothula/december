import React from 'react';
import PortalLayout from './PortalLayout';
import { CUSTOMER_NAV_ITEMS } from '../config/navigation';

export default function CustomerLayout() {
  return <PortalLayout portalLabel="Customer Portal" navItems={CUSTOMER_NAV_ITEMS} />;
}
