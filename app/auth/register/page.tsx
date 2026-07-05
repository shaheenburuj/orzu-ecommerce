import React from 'react';
import type { Metadata } from 'next';
import RegisterClient from './RegisterClient';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create your ORZU account for faster checkout, order tracking, and exclusive offers.',
};

export default function RegisterPage() {
  return <RegisterClient />;
}
