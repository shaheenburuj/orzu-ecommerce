import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Spinner } from '@/components/ui/Spinner';
import LoginClient from './LoginClient';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your ORZU account to track orders, manage wishlist, and more.',
};

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center">
        <Spinner size="lg" label="Loading..." />
      </div>
    }>
      <LoginClient />
    </Suspense>
  );
}
