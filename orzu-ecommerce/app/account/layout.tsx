import React from 'react';
import type { Metadata } from 'next';
import AccountLayoutClient from './AccountLayoutClient';

export const metadata: Metadata = {
  title: {
    default: 'My Account',
    template: '%s — My Account — ORZU',
  },
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountLayoutClient>{children}</AccountLayoutClient>;
}
