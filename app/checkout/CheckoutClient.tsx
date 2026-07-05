'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ShoppingBag,
  Truck,
  MapPin,
  Lock,
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { getMyCartAction } from '@/lib/actions/cart-actions';

// ── Types ──────────────────────────────────────────────────────────

interface CartItem {
  id: number;
  cartId: string;
  productId: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number | null;
  color: string | null;
  size: string | null;
  quantity: number;
  stock: number;
}

interface ShippingData {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  country: string;
}

interface PaymentData {
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardName: string;
}

type Step = 1 | 2 | 3 | 4;

const STEP_LABELS: Record<Step, string> = {
  1: 'Cart Review',
  2: 'Shipping',
  3: 'Payment',
  4: 'Confirmation',
};

const STEP_ICONS: Record<Step, React.FC<{ className?: string }>> = {
  1: ShoppingBag,
  2: MapPin,
  3: CreditCard,
  4: Check,
};

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

// ── Props ──────────────────────────────────────────────────────────

interface CheckoutClientProps {
  initialCartId: string;
  initialItems: CartItem[];
  initialSubtotal: number;
  isLoggedIn: boolean;
  userId: string | null;
}

export default function CheckoutClient({
  initialCartId,
  initialItems,
  initialSubtotal,
  isLoggedIn,
  userId,
}: CheckoutClientProps) {
  const router = useRouter();
  const { success, error: showError } = useToast();

  const [step, setStep] = useState<Step>(1);
  const [cartItems, setCartItems] = useState<CartItem[]>(initialItems);
  const [cartId, setCartId] = useState(initialCartId);
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Shipping form
  const [shipping, setShipping] = useState<ShippingData>({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    province: '',
    country: 'Pakistan',
  });
  const [shippingErrors, setShippingErrors] = useState<
    Partial<Record<keyof ShippingData, string>>
  >({});

  // Payment form
  const [payment, setPayment] = useState<PaymentData>({
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: '',
  });
  const [paymentErrors, setPaymentErrors] = useState<
    Partial<Record<keyof PaymentData, string>>
  >({});
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  // Order confirmation
  const [orderNumber, setOrderNumber] = useState('');
  const [orderDate, setOrderDate] = useState('');

  // On mount: ensure we have the latest cart from server
  useEffect(() => {
    setMounted(true);

    if (!cartId) {
      (async () => {
        const res = await getMyCartAction();
        if (res.success && res.data) {
          setCartId(res.data.cartId);
          setCartItems(res.data.items);
        }
      })();
    }
  }, [cartId]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shippingCost = subtotal >= 3000 ? 0 : 250;
  const total = subtotal + shippingCost;

  // ── Validation ──────────────────────────────────────────────────

  const validateShipping = useCallback((): boolean => {
    const errors: Partial<Record<keyof ShippingData, string>> = {};
    if (!shipping.fullName.trim() || shipping.fullName.trim().length < 2)
      errors.fullName = 'Full name is required';
    if (!shipping.phone.trim() || shipping.phone.trim().length < 7)
      errors.phone = 'Valid phone number is required';
    if (!shipping.street.trim() || shipping.street.trim().length < 3)
      errors.street = 'Street address is required';
    if (!shipping.city.trim() || shipping.city.trim().length < 2)
      errors.city = 'City is required';
    if (!shipping.province.trim() || shipping.province.trim().length < 2)
      errors.province = 'Province is required';
    if (!shipping.country.trim() || shipping.country.trim().length < 2)
      errors.country = 'Country is required';

    let emailValid = true;
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Valid email is required');
      emailValid = false;
    } else {
      setEmailError('');
    }

    setShippingErrors(errors);
    return Object.keys(errors).length === 0 && emailValid;
  }, [shipping, email]);

  const validatePayment = useCallback((): boolean => {
    const errors: Partial<Record<keyof PaymentData, string>> = {};
    const cardDigits = payment.cardNumber.replace(/\s/g, '');
    if (cardDigits.length !== 16)
      errors.cardNumber = 'Card number must be 16 digits';
    if (!/^\d{2}\/\d{2}$/.test(payment.cardExpiry))
      errors.cardExpiry = 'Use MM/YY format';
    if (!/^\d{3,4}$/.test(payment.cardCvv)) errors.cardCvv = 'Invalid CVV';
    if (!payment.cardName.trim() || payment.cardName.trim().length < 2)
      errors.cardName = 'Name on card is required';

    setPaymentErrors(errors);
    return Object.keys(errors).length === 0;
  }, [payment]);

  // ── Step Handlers ───────────────────────────────────────────────

  const goToStep = useCallback((s: Step) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNextFromCart = useCallback(() => {
    if (cartItems.length === 0) {
      showError('Your cart is empty');
      return;
    }
    goToStep(2);
  }, [cartItems.length, goToStep, showError]);

  const handleNextFromShipping = useCallback(() => {
    if (validateShipping()) {
      goToStep(3);
    }
  }, [validateShipping, goToStep]);

  const handlePlaceOrder = useCallback(async () => {
    if (!validatePayment()) return;

    setIsProcessing(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartId,
          email,
          paymentMethod: 'card',
          fullName: shipping.fullName,
          phone: shipping.phone,
          street: shipping.street,
          city: shipping.city,
          province: shipping.province,
          country: shipping.country,
        }),
      });

      const body = await res.json();

      if (!body.success || !body.data) {
        throw new Error(body.error ?? 'Failed to process order');
      }

      const order = body.data.order;

      // Set confirmation details from the real DB order
      setOrderNumber(order.orderNumber);
      setOrderDate(
        new Date(order.createdAt).toLocaleDateString('en-PK', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      );

      setCartItems([]);
      goToStep(4);

      // Dispatch cart-updated so the header badge clears
      window.dispatchEvent(
        new CustomEvent('cart-updated', { detail: { count: 0 } }),
      );

      success('Order placed successfully!', `Order #${order.orderNumber}`);
    } catch (err: any) {
      showError(
        'Something went wrong',
        err.message ?? 'Please try again',
      );
    }

    setIsProcessing(false);
  }, [
    validatePayment,
    cartId,
    email,
    shipping,
    success,
    showError,
    goToStep,
  ]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="skeleton h-8 w-48 rounded-lg mb-8" />
        <div className="skeleton h-64 w-full rounded-xl" />
      </div>
    );
  }

  // ── Step Indicator ──────────────────────────────────────────────

  const stepIndicator = (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {([1, 2, 3, 4] as Step[]).map((s, i) => {
          const isActive = step === s;
          const isCompleted = step > s;
          const Icon = STEP_ICONS[s];
          return (
            <React.Fragment key={s}>
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => isCompleted && goToStep(s)}
                  disabled={!isCompleted && !isActive}
                  className={cn(
                    'focus-ring flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-200',
                    isCompleted
                      ? 'border-accent-600 bg-accent-600 text-white cursor-pointer'
                      : isActive
                        ? 'border-accent-600 bg-accent-50 text-accent-600'
                        : 'border-neutral-200 bg-white text-neutral-400 cursor-default',
                  )}
                  aria-current={isActive ? 'step' : undefined}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </button>
                <span
                  className={cn(
                    'mt-1.5 text-xs font-medium hidden sm:block',
                    isActive
                      ? 'text-accent-600'
                      : isCompleted
                        ? 'text-neutral-700'
                        : 'text-neutral-400',
                  )}
                >
                  {STEP_LABELS[s]}
                </span>
              </div>
              {i < 3 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-2 mb-5 sm:mb-7',
                    step > s ? 'bg-accent-600' : 'bg-neutral-200',
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );

  // ── Render Step Content ────────────────────────────────────────

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">
              Review Your Items
            </h2>
            {cartItems.length === 0 ? (
              <div className="mt-6 text-center py-12 text-neutral-500">
                <ShoppingBag className="mx-auto h-12 w-12 text-neutral-300 mb-3" />
                <p>Your cart is empty</p>
                <Link
                  href="/products"
                  className="text-accent-600 hover:underline mt-2 inline-block"
                >
                  Browse products
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={`${item.id}`}
                    className="flex items-center gap-4 rounded-lg border border-neutral-200 bg-white p-4"
                  >
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-neutral-300">
                          <ShoppingBag className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-neutral-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.color && `Color: ${item.color} `}
                        {item.size && `| Size: ${item.size} `}
                        | Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-neutral-900 whitespace-nowrap">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4">
              <Link
                href="/cart"
                className="text-sm text-accent-600 hover:underline"
              >
                <ChevronLeft className="inline h-4 w-4 mr-1" />
                Back to Cart
              </Link>
              <Button
                onClick={handleNextFromCart}
                disabled={cartItems.length === 0}
              >
                Continue to Shipping
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case 2:
        return (
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">
              Shipping Information
            </h2>

            <div className="mt-6 space-y-4">
              <Input
                label="Email (for order updates)"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={emailError}
                placeholder="your@email.com"
              />

              <Input
                label="Full Name"
                value={shipping.fullName}
                onChange={(e) =>
                  setShipping({ ...shipping, fullName: e.target.value })
                }
                error={shippingErrors.fullName}
                placeholder="Ayesha Khan"
              />

              <Input
                label="Phone Number"
                value={shipping.phone}
                onChange={(e) =>
                  setShipping({ ...shipping, phone: e.target.value })
                }
                error={shippingErrors.phone}
                placeholder="0300 1234567"
              />

              <Input
                label="Street Address"
                value={shipping.street}
                onChange={(e) =>
                  setShipping({ ...shipping, street: e.target.value })
                }
                error={shippingErrors.street}
                placeholder="House #12, Street 5, Block A"
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  value={shipping.city}
                  onChange={(e) =>
                    setShipping({ ...shipping, city: e.target.value })
                  }
                  error={shippingErrors.city}
                  placeholder="Lahore"
                />
                <Input
                  label="Province"
                  value={shipping.province}
                  onChange={(e) =>
                    setShipping({ ...shipping, province: e.target.value })
                  }
                  error={shippingErrors.province}
                  placeholder="Punjab"
                />
              </div>

              <Input
                label="Country"
                value={shipping.country}
                onChange={(e) =>
                  setShipping({ ...shipping, country: e.target.value })
                }
                error={shippingErrors.country}
                placeholder="Pakistan"
              />
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-4">
              <Button variant="secondary" onClick={() => goToStep(1)}>
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
              <Button onClick={handleNextFromShipping}>
                Continue to Payment
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case 3:
        return (
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">
              Payment Details
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              This is a simulated payment — no real charges will be made.
            </p>

            <div className="mt-6 space-y-4">
              <Input
                label="Card Number"
                value={formatCardNumber(payment.cardNumber)}
                onChange={(e) =>
                  setPayment({ ...payment, cardNumber: e.target.value })
                }
                error={paymentErrors.cardNumber}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
              />
              <Input
                label="Name on Card"
                value={payment.cardName}
                onChange={(e) =>
                  setPayment({ ...payment, cardName: e.target.value })
                }
                error={paymentErrors.cardName}
                placeholder="Ayesha Khan"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Expiry (MM/YY)"
                  value={formatExpiry(payment.cardExpiry)}
                  onChange={(e) =>
                    setPayment({ ...payment, cardExpiry: e.target.value })
                  }
                  error={paymentErrors.cardExpiry}
                  placeholder="12/28"
                  maxLength={5}
                />
                <Input
                  label="CVV"
                  type="password"
                  value={payment.cardCvv}
                  onChange={(e) =>
                    setPayment({ ...payment, cardCvv: e.target.value })
                  }
                  error={paymentErrors.cardCvv}
                  placeholder="123"
                  maxLength={4}
                />
              </div>
            </div>

            {/* Order summary for this step */}
            <Card className="mt-6">
              <h3 className="text-sm font-semibold text-neutral-700">
                Order Summary
              </h3>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span className="font-medium text-neutral-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span className="font-medium text-neutral-900">
                    {shippingCost === 0
                      ? 'Free'
                      : formatPrice(shippingCost)}
                  </span>
                </div>
                <hr className="border-neutral-200" />
                <div className="flex justify-between text-base font-bold text-neutral-900">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </Card>

            <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-4">
              <Button variant="secondary" onClick={() => goToStep(2)}>
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
              <Button
                onClick={handlePlaceOrder}
                isLoading={isProcessing}
                leftIcon={<Lock className="h-4 w-4" />}
              >
                Place Order
              </Button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="text-center py-8">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success-100">
              <Check className="h-10 w-10 text-success-600" />
            </div>

            <h2 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
              Order Confirmed!
            </h2>
            <p className="mt-2 text-neutral-600">
              Thank you for your purchase. You&apos;ll receive a confirmation
              email shortly.
            </p>

            <Card className="mx-auto mt-8 max-w-sm text-left">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Order Number</span>
                  <span className="font-mono font-semibold text-neutral-900">
                    {orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Date</span>
                  <span className="text-neutral-900">{orderDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Total</span>
                  <span className="font-semibold text-neutral-900">
                    {formatPrice(total)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment</span>
                  <span className="text-success-600 font-medium">Paid</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Delivery Estimate</span>
                  <span className="text-neutral-900">3–5 Business Days</span>
                </div>
              </div>
            </Card>

            <div className="mt-8 flex justify-center gap-4">
              <Link href="/account/orders">
                <Button variant="secondary">View Order</Button>
              </Link>
              <Link href="/products">
                <Button variant="primary">Continue Shopping</Button>
              </Link>
            </div>

            {/* Guest account prompt */}
            <div className="mx-auto mt-8 max-w-md rounded-xl border border-neutral-200 bg-neutral-50 p-6">
              <h3 className="text-sm font-semibold text-neutral-900">
                Track your order
              </h3>
              <p className="mt-1 text-sm text-neutral-500">
                Create an account to track your orders and enjoy faster
                checkout next time.
              </p>
              <Link href="/auth/register">
                <Button variant="primary" size="sm" className="mt-4">
                  Create Account
                </Button>
              </Link>
              <p className="mt-2 text-xs text-neutral-400">
                Or{' '}
                <Link href="/" className="text-accent-600 hover:underline">
                  continue as guest
                </Link>
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      {stepIndicator}

      <Card>{renderStepContent()}</Card>
    </div>
  );
}
