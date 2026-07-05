'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import Card from '@/components/ui/Card';

const DEAL_TYPE_OPTIONS = [
  { value: 'percentage', label: 'Percentage (%)' },
  { value: 'fixed', label: 'Fixed Amount (PKR)' },
  { value: 'bundle', label: 'Bundle Deal' },
  { value: 'flash_sale', label: 'Flash Sale' },
];

export default function NewDealPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [discountValue, setDiscountValue] = useState('');
  const [minPurchase, setMinPurchase] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock submit
    console.log({
      title, description, type, discountValue, minPurchase, startDate, endDate, isActive,
    });
    router.push('/admin/deals');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/deals"
            className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Back to deals"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">New Deal</h1>
            <p className="mt-1 text-sm text-neutral-500">Create a promotional deal or flash sale</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-neutral-700">Deal Information</h2>
          <div className="space-y-4">
            <Input
              label="Deal Title *"
              placeholder="e.g. Summer Sale 2025"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Textarea
              label="Description"
              placeholder="Describe the deal — conditions, exclusions, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Deal Type *"
                placeholder="Select type"
                options={DEAL_TYPE_OPTIONS}
                value={type}
                onChange={(e) => setType(e.target.value)}
              />
              <Input
                label="Discount Value *"
                type="number"
                min={0}
                placeholder={type === 'percentage' ? 'e.g. 25' : 'e.g. 1000'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
                hint={type === 'percentage' ? 'Enter percentage (e.g. 25 for 25% off)' : 'Enter amount in PKR'}
              />
            </div>
            <Input
              label="Minimum Purchase (PKR)"
              type="number"
              min={0}
              placeholder="0 = No minimum"
              value={minPurchase}
              onChange={(e) => setMinPurchase(e.target.value)}
              hint="Minimum order amount required to apply this deal"
            />
          </div>
        </Card>

        {/* Duration */}
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-neutral-700">Duration</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Start Date *"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <Input
              label="End Date *"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>
          {startDate && endDate && new Date(endDate) < new Date(startDate) && (
            <p className="mt-2 text-xs text-danger-600" role="alert">
              End date must be after start date.
            </p>
          )}
        </Card>

        {/* Status */}
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-neutral-700">Status</h2>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="radio"
                name="isActive"
                checked={isActive === true}
                onChange={() => setIsActive(true)}
                className="focus-ring h-4 w-4 text-accent-600"
              />
              Active
            </label>
            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="radio"
                name="isActive"
                checked={isActive === false}
                onChange={() => setIsActive(false)}
                className="focus-ring h-4 w-4 text-neutral-400"
              />
              Inactive (Draft)
            </label>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            Inactive deals will not be visible to customers until activated.
          </p>
        </Card>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={
              !title || !type || !discountValue || !startDate || !endDate ||
              (!!startDate && !!endDate && new Date(endDate) < new Date(startDate))
            }
          >
            Create Deal
          </Button>
        </div>
      </form>
    </div>
  );
}
