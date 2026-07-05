'use client';

import React, { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/admin/DataTable';

// ── Mock Data ──────────────────────────────────────────────────────────

type MockReturnStatus = 'requested' | 'approved' | 'rejected' | 'refunded';

interface MockReturn {
  id: string;
  orderNumber: string;
  customer: string;
  product: string;
  reason: string;
  status: MockReturnStatus;
  date: string;
  amount: number;
}

const MOCK_RETURNS: MockReturn[] = [
  { id: '1', orderNumber: 'ORZU-S9T0U1', customer: 'Laiba Tariq', product: 'Canvas Shoulder Bag', reason: 'Wrong size delivered', status: 'requested', date: '2025-02-01', amount: 5500 },
  { id: '2', orderNumber: 'ORZU-D4E5F6', customer: 'Fatima Ali', product: 'Elegant Leather Tote', reason: 'Defective stitching', status: 'approved', date: '2025-01-28', amount: 8500 },
  { id: '3', orderNumber: 'ORZU-A1B2C3', customer: 'Ayesha Khan', product: 'Chic Crossbody Bag', reason: 'Color mismatch', status: 'refunded', date: '2025-01-20', amount: 6200 },
  { id: '4', orderNumber: 'ORZU-P6Q7R8', customer: 'Hira Nawaz', product: 'Classic Clutch Evening', reason: 'Changed mind', status: 'requested', date: '2025-02-03', amount: 4800 },
  { id: '5', orderNumber: 'ORZU-J0K1L2', customer: 'Sana Malik', product: 'Mini Sling Bag', reason: 'Damaged upon arrival', status: 'rejected', date: '2025-01-15', amount: 3900 },
];

const STATUS_VARIANT: Record<MockReturnStatus, BadgeVariant> = {
  requested: 'warning',
  approved: 'info',
  rejected: 'danger',
  refunded: 'success',
};

const statusLabel: Record<MockReturnStatus, string> = {
  requested: 'Requested',
  approved: 'Approved',
  rejected: 'Rejected',
  refunded: 'Refunded',
};

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState(MOCK_RETURNS);
  const [rejectTarget, setRejectTarget] = useState<MockReturn | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = (item: MockReturn) => {
    setReturns((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, status: 'approved' as MockReturnStatus } : r)),
    );
  };

  const handleReject = () => {
    if (!rejectTarget) return;
    setReturns((prev) =>
      prev.map((r) =>
        r.id === rejectTarget.id ? { ...r, status: 'rejected' as MockReturnStatus } : r,
      ),
    );
    setRejectTarget(null);
    setRejectReason('');
  };

  const columns: Column<MockReturn>[] = [
    {
      key: 'id',
      label: 'Return ID',
      render: (item) => (
        <span className="font-mono text-xs font-medium text-neutral-700">RTN-{item.id.padStart(4, '0')}</span>
      ),
    },
    {
      key: 'orderNumber',
      label: 'Order',
      render: (item) => (
        <span className="font-mono text-xs text-accent-600">{item.orderNumber}</span>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      hideOnTablet: true,
      render: (item) => <span className="text-neutral-700">{item.customer}</span>,
    },
    {
      key: 'product',
      label: 'Product',
      hideOnMobile: true,
      render: (item) => <span className="text-neutral-600">{item.product}</span>,
    },
    {
      key: 'reason',
      label: 'Reason',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm truncate max-w-[200px] block">{item.reason}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <Badge variant={STATUS_VARIANT[item.status]}>{statusLabel[item.status]}</Badge>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      hideOnTablet: true,
      render: (item) => <span className="text-neutral-500 text-sm">{item.date}</span>,
    },
    {
      key: 'actions',
      label: '',
      render: (item) => {
        if (item.status !== 'requested') return null;
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleApprove(item);
              }}
              className="focus-ring inline-flex items-center justify-center rounded-lg p-1.5 text-emerald-500 hover:bg-emerald-50 transition-colors"
              aria-label="Approve return"
              title="Approve"
            >
              <CheckCircle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRejectTarget(item);
              }}
              className="focus-ring inline-flex items-center justify-center rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition-colors"
              aria-label="Reject return"
              title="Reject"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Returns</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage return requests — {returns.filter((r) => r.status === 'requested').length} pending
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Requests', value: returns.length, color: 'text-neutral-900' },
          { label: 'Pending', value: returns.filter((r) => r.status === 'requested').length, color: 'text-amber-600' },
          { label: 'Approved', value: returns.filter((r) => r.status === 'approved').length, color: 'text-sky-600' },
          { label: 'Refunded', value: returns.filter((r) => r.status === 'refunded').length, color: 'text-emerald-600' },
        ].map((stat) => (
          <Card key={stat.label}>
            <p className={cn('text-2xl font-bold', stat.color)}>{stat.value}</p>
            <p className="text-xs text-neutral-500">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Table */}
      <DataTable<MockReturn>
        columns={columns}
        data={returns}
        rowKey={(r) => r.id}
        emptyHeadline="No return requests"
        emptyMessage="There are no return requests to review."
      />

      {/* Rejection Modal */}
      <Modal
        isOpen={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject Return Request"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Reject return for <strong>{rejectTarget?.product}</strong> from{' '}
            <strong>{rejectTarget?.customer}</strong>?
          </p>
          <Textarea
            label="Rejection Reason *"
            placeholder="Explain why this return is being rejected..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows={3}
            required
          />
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleReject}
              disabled={!rejectReason.trim()}
            >
              Reject Return
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
