// ── Domain Enums ──────────────────────────────────────────────────────

export enum OrderStatus {
  Pending = 'pending',
  Processing = 'processing',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
  Returned = 'returned',
}

export enum PaymentStatus {
  Pending = 'pending',
  Paid = 'paid',
  Failed = 'failed',
  Refunded = 'refunded',
}

export enum ProductStatus {
  Active = 'active',
  Draft = 'draft',
}

export enum ReturnStatus {
  Requested = 'requested',
  Approved = 'approved',
  Rejected = 'rejected',
  Refunded = 'refunded',
}

export enum CourierStatus {
  Pending = 'pending',
  PickedUp = 'picked_up',
  InTransit = 'in_transit',
  Delivered = 'delivered',
  Failed = 'failed',
}

export enum DealType {
  Percentage = 'percentage',
  Fixed = 'fixed',
  Bundle = 'bundle',
  FlashSale = 'flash_sale',
}

export enum UserRole {
  Customer = 'customer',
  Admin = 'admin',
}

// ── Filter & Pagination Types ─────────────────────────────────────────

export interface ProductFilters {
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  size?: string;
  material?: string;
  sort?: 'popularity' | 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
}

export interface OrderFilters {
  status?: OrderStatus;
  dateFrom?: string;
  dateTo?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface AdminTableFilters {
  q?: string;
  page?: number;
  limit?: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

// ── Response Wrappers ─────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ServerActionResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
