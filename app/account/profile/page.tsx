import React from 'react';
import type { Metadata } from 'next';
import ProfileClient from './ProfileClient';

export const metadata: Metadata = {
  title: 'My Profile',
  description: 'Manage your account information.',
};

export default function ProfilePage() {
  return <ProfileClient />;
}
