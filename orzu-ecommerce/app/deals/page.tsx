import React from 'react';
import type { Metadata } from 'next';
import DealsPageClient from './DealsPageClient';

export const metadata: Metadata = {
  title: 'Deals & Offers',
  description: 'Shop the best deals on premium ladies bags — flash sales, bundle offers, and seasonal discounts.',
};

export default function DealsPage() {
  return <DealsPageClient />;
}
