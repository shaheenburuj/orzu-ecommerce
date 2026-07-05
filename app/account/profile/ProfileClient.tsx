'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { User, Save, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';

export default function ProfileClient() {
  const { data: session, status: sessionStatus } = useSession();
  const { success, error: showError } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (session?.user && !initialized) {
      setFormData({
        name: session.user.name ?? '',
        email: session.user.email ?? '',
        phone: '',
      });
      setInitialized(true);
    }
  }, [session, initialized]);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (formData.phone && !/^[\d\s+\-()]{7,20}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;

      setIsSubmitting(true);

      try {
        // Store profile updates locally for now
        // In production, this would call a dedicated updateProfileAction
        const stored = localStorage.getItem('orzu-profile');
        const profileData = stored ? JSON.parse(stored) : {};
        const updated = { ...profileData, ...formData };
        localStorage.setItem('orzu-profile', JSON.stringify(updated));

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 600));

        success('Profile updated successfully');
      } catch {
        showError('Failed to update profile', 'Please try again.');
      }

      setIsSubmitting(false);
    },
    [formData, validate, success, showError],
  );

  // Loading state
  if (sessionStatus === 'loading') {
    return (
      <div>
        <Skeleton className="h-9 w-40 mb-8" />
        <Card className="max-w-lg">
          <div className="space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-neutral-200">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div>
                <Skeleton className="h-5 w-40 mb-1" />
                <Skeleton className="h-4 w-48" />
              </div>
            </div>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900 mb-8">
        My Profile
      </h1>

      <Card className="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-neutral-200">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-100">
              <User className="h-8 w-8 text-accent-600" />
            </div>
            <div>
              <p className="font-semibold text-neutral-900">{formData.name || 'Your Name'}</p>
              <p className="text-sm text-neutral-500">{formData.email || 'your@email.com'}</p>
            </div>
          </div>

          <Input
            label="Full Name"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
            placeholder="Your name"
          />

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            placeholder="your@email.com"
          />

          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            error={errors.phone}
            placeholder="0300 1234567"
          />

          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
