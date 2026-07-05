import React from 'react';
import type { Metadata } from 'next';
import AddressesClient from './AddressesClient';

export const metadata: Metadata = {
  title: 'My Addresses',
  description: 'Manage your shipping addresses.',
};

export default function AddressesPage() {
  return <AddressesClient />;
}
