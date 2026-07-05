'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { MapPin, Plus, Edit3, Trash2, Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';

interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  country: string;
  isDefault: boolean;
}

function loadAddresses(): Address[] {
  try {
    const stored = localStorage.getItem('orzu-addresses');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveAddresses(addresses: Address[]): void {
  localStorage.setItem('orzu-addresses', JSON.stringify(addresses));
}

const emptyForm: Omit<Address, 'id'> = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  city: '',
  province: '',
  country: 'Pakistan',
  isDefault: false,
};

export default function AddressesClient() {
  const { success, error: showError } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setAddresses(loadAddresses());
    setMounted(true);
  }, []);

  const resetForm = useCallback(() => {
    setForm(emptyForm);
    setFormErrors({});
    setEditingId(null);
  }, []);

  const openAddModal = useCallback(() => {
    resetForm();
    setModalOpen(true);
  }, [resetForm]);

  const openEditModal = useCallback((address: Address) => {
    setForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      province: address.province,
      country: address.country,
      isDefault: address.isDefault,
    });
    setEditingId(address.id);
    setModalOpen(true);
    setFormErrors({});
  }, []);

  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2)
      errors.fullName = 'Full name is required';
    if (!form.phone.trim() || form.phone.trim().length < 7)
      errors.phone = 'Valid phone number is required';
    if (!form.street.trim() || form.street.trim().length < 3)
      errors.street = 'Street address is required';
    if (!form.city.trim() || form.city.trim().length < 2)
      errors.city = 'City is required';
    if (!form.province.trim() || form.province.trim().length < 2)
      errors.province = 'Province is required';
    if (!form.country.trim() || form.country.trim().length < 2)
      errors.country = 'Country is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [form]);

  const handleSave = useCallback(() => {
    if (!validateForm()) return;

    let updated: Address[];
    const newAddress: Address = {
      id: editingId || `addr-${Date.now()}`,
      ...form,
    };

    if (editingId) {
      updated = addresses.map((a) => (a.id === editingId ? newAddress : a));
    } else {
      updated = [...addresses, newAddress];
    }

    // If new address is default, unmark others
    if (form.isDefault) {
      updated = updated.map((a) => ({
        ...a,
        isDefault: a.id === newAddress.id,
      }));
    }

    // If no default, make the first one default
    if (!updated.some((a) => a.isDefault) && updated.length > 0) {
      updated[0].isDefault = true;
    }

    saveAddresses(updated);
    setAddresses(updated);
    setModalOpen(false);
    resetForm();
    success(editingId ? 'Address updated' : 'Address added');
  }, [form, editingId, addresses, validateForm, resetForm, success]);

  const handleDelete = useCallback(() => {
    if (!deleteId) return;
    const updated = addresses.filter((a) => a.id !== deleteId);

    // If deleted address was default, make another one default
    const deletedAddress = addresses.find((a) => a.id === deleteId);
    if (deletedAddress?.isDefault && updated.length > 0) {
      updated[0].isDefault = true;
    }

    saveAddresses(updated);
    setAddresses(updated);
    setDeleteId(null);
    success('Address removed');
  }, [deleteId, addresses, success]);

  const handleSetDefault = useCallback(
    (id: string) => {
      const updated = addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }));
      saveAddresses(updated);
      setAddresses(updated);
      success('Default address updated');
    },
    [addresses, success],
  );

  if (!mounted) {
    return (
      <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="skeleton h-32 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            My Addresses
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {addresses.length} saved address{addresses.length !== 1 ? 'es' : ''}
          </p>
        </div>
        <Button onClick={openAddModal} leftIcon={<Plus className="h-4 w-4" />}>
          Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-7 w-7" />}
          headline="No saved addresses"
          description="Add a shipping address for faster checkout."
          actionLabel="Add Address"
          onAction={openAddModal}
        />
      ) : (
        <div className="space-y-4">
          {addresses.map((address) => (
            <Card key={address.id} className="p-4 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-neutral-900">
                      {address.label}
                    </span>
                    {address.isDefault && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-medium text-accent-600">
                        <Star className="h-3 w-3 fill-current" />
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-neutral-700">{address.fullName}</p>
                  <p className="text-sm text-neutral-500">
                    {address.street}, {address.city}, {address.province},{' '}
                    {address.country}
                  </p>
                  <p className="text-sm text-neutral-500">{address.phone}</p>
                </div>

                <div className="flex flex-shrink-0 items-center gap-1">
                  {!address.isDefault && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetDefault(address.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(address)}
                    className="focus-ring rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
                    aria-label={`Edit ${address.label}`}
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(address.id)}
                    className="focus-ring rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-danger-600"
                    aria-label={`Delete ${address.label}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title={editingId ? 'Edit Address' : 'Add Address'}
      >
        <div className="space-y-4">
          <Input
            label="Label"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            placeholder="Home, Office, etc."
          />

          <Input
            label="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            error={formErrors.fullName}
            placeholder="Ayesha Khan"
          />

          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            error={formErrors.phone}
            placeholder="0300 1234567"
          />

          <Input
            label="Street Address"
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            error={formErrors.street}
            placeholder="House #12, Street 5, Block A"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              error={formErrors.city}
              placeholder="Lahore"
            />
            <Input
              label="Province"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              error={formErrors.province}
              placeholder="Punjab"
            />
          </div>

          <Input
            label="Country"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            error={formErrors.country}
            placeholder="Pakistan"
          />

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="focus-ring h-4 w-4 rounded border-neutral-300 text-accent-600"
            />
            <span className="text-sm text-neutral-700">Set as default address</span>
          </label>

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setModalOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" onClick={handleSave}>
              {editingId ? 'Update' : 'Save'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Remove address?"
        description="Are you sure you want to remove this address?"
        confirmLabel="Remove"
        variant="danger"
      />
    </div>
  );
}
