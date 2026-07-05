import React from 'react';
import type { Metadata } from 'next';
import AccountDashboardClient from './AccountDashboardClient';

export const metadata: Metadata = {
  title: 'My Account',
};

export default function AccountDashboardPage() {
  return <AccountDashboardClient />;
}
