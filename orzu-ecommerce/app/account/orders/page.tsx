import React from 'react';
import type { Metadata } from 'next';
import OrdersClient from './OrdersClient';

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View and track your orders.',
};

export default function OrdersPage() {
  return <OrdersClient />;
}
