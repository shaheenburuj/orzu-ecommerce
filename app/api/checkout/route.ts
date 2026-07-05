import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { CartRepository, AddressRepository } from '@/lib/repositories';
import { processOrder } from '@/services/checkout-service';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id ?? null;

    const body = await request.json();
    const {
      cartId,
      email,
      paymentMethod,
      fullName,
      phone,
      street,
      city,
      province,
      country,
    } = body;

    // ── Validate required fields ────────────────────────────────────
    if (!cartId || !email || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: cartId, email, paymentMethod' },
        { status: 400 },
      );
    }

    // ── Fetch cart items ────────────────────────────────────────────
    const rows = await CartRepository.getCartItems(cartId);
    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 },
      );
    }

    // ── Build items array ───────────────────────────────────────────
    let subtotal = 0;
    const items: Array<{
      productId: number;
      productName: string;
      productImage?: string | null;
      color?: string | null;
      size?: string | null;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }> = [];

    for (const row of rows) {
      const ci = row.cart_items;
      const p = row.products;
      if (!ci || !p) continue;

      const unitPrice = p.discountPrice && p.discountPrice > 0
        ? p.discountPrice
        : p.price;
      const totalPrice = unitPrice * ci.quantity;

      items.push({
        productId: ci.productId,
        productName: p.name ?? 'Unknown',
        productImage: null,
        color: ci.color ?? null,
        size: ci.size ?? null,
        quantity: ci.quantity,
        unitPrice,
        totalPrice,
      });

      subtotal += totalPrice;
    }

    const shippingCost = subtotal >= 3000 ? 0 : 250;
    const total = subtotal + shippingCost;

    // ── Create shipping address (for logged-in users) ───────────────
    let shippingAddressId: number | null = null;
    let addressNote = '';

    if (userId && fullName && street && city) {
      try {
        const address = await AddressRepository.create({
          userId,
          label: 'Checkout',
          fullName,
          phone: phone ?? '',
          street,
          city,
          province: province ?? '',
          country: country ?? 'Pakistan',
          isDefault: false,
        });
        shippingAddressId = address.id;
      } catch {
        // Address creation failed — fall through to guest handling
      }
    }

    // For guest orders, embed address in notes
    if (!shippingAddressId && fullName) {
      addressNote = JSON.stringify({
        fullName,
        phone: phone ?? '',
        street,
        city,
        province: province ?? '',
        country: country ?? 'Pakistan',
      });
    }

    // ── Process the order ───────────────────────────────────────────
    const result = await processOrder({
      email,
      subtotal,
      shippingCost,
      discount: 0,
      total,
      paymentMethod,
      shippingAddressId,
      notes: addressNote || null,
      userId,
      cartId,
      items,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error ?? 'Failed to process order' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        order: result.data,
      },
    });
  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, error: 'Something went wrong' },
      { status: 500 },
    );
  }
}
