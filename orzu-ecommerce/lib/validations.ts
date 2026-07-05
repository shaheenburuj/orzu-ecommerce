import { z } from 'zod';

// ── Auth ──────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email address'),
    phone: z
      .string()
      .regex(/^[\d\s+\-()]{7,20}$/, 'Please enter a valid phone number')
      .optional()
      .or(z.literal('')),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── Products ──────────────────────────────────────────────────────────

const imageSchema = z.object({
  url: z.string().min(1, 'Image URL is required'),
  alt: z.string().optional().default(''),
  sortOrder: z.number().int().min(0).default(0),
});

const colorSchema = z.object({
  name: z.string().min(1, 'Color name is required'),
  hexCode: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Invalid hex color'),
});

const sizeSchema = z.object({
  name: z.string().min(1, 'Size name is required'),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required').max(200),
  description: z.string().optional().default(''),
  sku: z.string().min(1, 'SKU is required').max(50),
  categoryId: z.number().int().positive('Category is required'),
  price: z.number().positive('Price must be positive'),
  discountPrice: z
    .number()
    .nonnegative()
    .optional()
    .nullable()
    .refine((val) => val === null || val === undefined || val >= 0, {
      message: 'Discount price must be non-negative',
    }),
  material: z.string().optional().default(''),
  stock: z.number().int().nonnegative('Stock must be non-negative'),
  status: z.enum(['active', 'draft']).default('active'),
  isNew: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  tags: z.string().optional().default(''),
  images: z.array(imageSchema).min(1, 'At least one image is required'),
  colors: z.array(colorSchema).min(1, 'At least one color is required'),
  sizes: z.array(sizeSchema).min(1, 'At least one size is required'),
});

export const productFormSchema = productSchema.refine(
  (data) => {
    if (data.discountPrice && data.discountPrice > 0) {
      return data.discountPrice < data.price;
    }
    return true;
  },
  {
    message: 'Discount price must be less than regular price',
    path: ['discountPrice'],
  }
);

// ── Categories ────────────────────────────────────────────────────────

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().optional().default(''),
  parentId: z.number().int().positive().optional().nullable(),
  image: z.string().optional().default(''),
  sortOrder: z.number().int().min(0).default(0),
});

// ── Addresses ─────────────────────────────────────────────────────────

export const addressSchema = z.object({
  label: z.string().optional().default('Home'),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z
    .string()
    .min(7, 'Phone number is required')
    .regex(/^[\d\s+\-()]{7,20}$/, 'Invalid phone number'),
  street: z.string().min(3, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  province: z.string().min(2, 'Province is required'),
  country: z.string().min(2, 'Country is required').default('Pakistan'),
  isDefault: z.boolean().default(false),
});

// ── Checkout / Orders ─────────────────────────────────────────────────

export const orderSchema = z.object({
  email: z.string().email('Valid email is required'),
  shippingAddressId: z.number().int().positive().optional(),
  address: addressSchema.optional(),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  notes: z.string().optional().default(''),
});

export const checkoutSchema = z.object({
  email: z.string().email('Valid email is required'),
  shippingAddressId: z.number().int().positive().optional(),
  address: addressSchema.optional(),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  cardNumber: z
    .string()
    .regex(/^\d{16}$/, 'Card number must be 16 digits')
    .optional(),
  cardExpiry: z
    .string()
    .regex(/^\d{2}\/\d{2}$/, 'Use MM/YY format')
    .optional(),
  cardCvv: z.string().regex(/^\d{3,4}$/, 'Invalid CVV').optional(),
  cardName: z.string().min(1, 'Name on card is required').optional(),
  notes: z.string().optional().default(''),
});

// ── Deals ─────────────────────────────────────────────────────────────

export const dealSchema = z
  .object({
    title: z.string().min(2, 'Deal title is required').max(200),
    description: z.string().optional().default(''),
    type: z.enum(['percentage', 'fixed', 'bundle', 'flash_sale']),
    discountValue: z.number().positive('Discount value must be positive'),
    minPurchase: z.number().nonnegative().optional().nullable(),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    isActive: z.boolean().default(true),
    image: z.string().optional().default(''),
    productIds: z.array(z.number().int().positive()).optional().default([]),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return end > start;
    },
    {
      message: 'End date must be after start date',
      path: ['endDate'],
    }
  )
  .refine(
    (data) => {
      if (data.type === 'percentage') {
        return data.discountValue <= 100;
      }
      return true;
    },
    {
      message: 'Percentage discount cannot exceed 100%',
      path: ['discountValue'],
    }
  );

// ── Returns ───────────────────────────────────────────────────────────

export const returnRequestSchema = z.object({
  orderItemId: z.number().int().positive(),
  reason: z.string().min(10, 'Please provide a detailed reason for the return'),
});

// ── Courier ───────────────────────────────────────────────────────────

export const courierAssignmentSchema = z.object({
  courierName: z.string().min(2, 'Courier name is required'),
  trackingId: z.string().min(1, 'Tracking ID is required'),
  status: z
    .enum(['pending', 'picked_up', 'in_transit', 'delivered', 'failed'])
    .default('pending'),
});

// ── Profile ───────────────────────────────────────────────────────────

export const profileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email'),
  phone: z
    .string()
    .regex(/^[\d\s+\-()]{7,20}$/, 'Please enter a valid phone number')
    .optional()
    .or(z.literal('')),
});

export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── Newsletter ────────────────────────────────────────────────────────

export const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

// ── Search / Filters ──────────────────────────────────────────────────

export const searchParamsSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  color: z.string().optional(),
  size: z.string().optional(),
  material: z.string().optional(),
  sort: z
    .enum(['popularity', 'price_asc', 'price_desc', 'newest'])
    .optional()
    .default('popularity'),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

// ── Inferred Types ────────────────────────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ProductFormInput = z.infer<typeof productFormSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type DealInput = z.infer<typeof dealSchema>;
export type ReturnRequestInput = z.infer<typeof returnRequestSchema>;
export type CourierAssignmentInput = z.infer<typeof courierAssignmentSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;
export type SearchParamsInput = z.infer<typeof searchParamsSchema>;
