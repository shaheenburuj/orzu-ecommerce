import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OrderDetailClient from './OrderDetailClient';

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OrderDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Order #${id}`,
    description: `View details for order #${id}.`,
  };
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;

  // TODO: fetch order from service — for now render client with id
  return <OrderDetailClient orderId={id} />;
}
