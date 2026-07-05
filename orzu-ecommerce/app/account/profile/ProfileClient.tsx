'use client';

import React, { useState, useCallback } from 'react';
import { User, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';

export default function ProfileClient() {
  const { success, error: showError } = useToast();

  const [formData, setFormData] = useState({
    name: 'Ayesha Khan',
    email: 'ayesha@orzu.com',
    phone: '0300 1234567',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;

      setIsSubmitting(true);
      // TODO: replace with actual API call
      setTimeout(() => {
        // Save to localStorage for demo
        try {
          localStorage.setItem('orzu-profile', JSON.stringify(formData));
          success('Profile updated successfully');
        } catch {
          showError('Failed to update profile', 'Please try again.');
        }
        setIsSubmitting(false);
      }, 800);
    },
    [formData, validate, success, showError],
  );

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
              <p className="font-semibold text-neutral-900">{formData.name}</p>
              <p className="text-sm text-neutral-500">{formData.email}</p>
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
