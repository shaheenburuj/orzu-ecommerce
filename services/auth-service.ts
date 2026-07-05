// ── Auth Service ───────────────────────────────────────────────────────
//
// Business logic for authentication: user registration and login.
// Delegates password hashing to bcryptjs and login to NextAuth.

import bcrypt from 'bcryptjs';
import { UserRepository } from '@/lib/repositories';
import { registerSchema, loginSchema } from '@/lib/validations';
import { signIn, auth } from '@/lib/auth';
import type { ServerActionResponse } from '@/lib/types';
import { UserRole } from '@/lib/types';
import type { AuthUser } from '@/lib/schema';

/**
 * Register a new user.
 * Validates with registerSchema, hashes the password, and creates the user
 * record via UserRepository.
 */
export async function registerUser(
  data: unknown,
): Promise<ServerActionResponse<Omit<AuthUser, 'passwordHash'>>> {
  try {
    const parsed = registerSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { name, email, phone, password } = parsed.data;

    // Check for existing user
    const existing = await UserRepository.findByEmail(email);
    if (existing) {
      return { success: false, error: 'An account with this email already exists' };
    }

    // Hash the password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create the user
    const user = await UserRepository.create({
      name,
      email,
      phone: phone || null,
      passwordHash,
      role: 'customer',
    });

    // Return user without the password hash
    const { passwordHash: _, ...safeUser } = user;
    return { success: true, data: safeUser };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Registration failed';
    return { success: false, error: message };
  }
}

/**
 * Log in a user with email and password.
 * Delegates to NextAuth's signIn function with the credentials provider.
 */
export async function loginUser(
  data: unknown,
): Promise<
  ServerActionResponse<{ id: string; name: string; email: string; role: string }>
> {
  try {
    const parsed = loginSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { email, password } = parsed.data;

    // Use NextAuth signIn with credentials
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (!result || result.error) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Fetch the full user to return a safe payload
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    return { success: false, error: 'Login failed' };
  }
}

/**
 * Get the currently authenticated user from the session.
 * Returns null if the user is not logged in.
 */
export async function getSessionUser(): Promise<
  ServerActionResponse<{
    id: string;
    name: string;
    email: string;
    role: string;
  } | null>
> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: true, data: null };
    }

    const user = await UserRepository.findById(session.user.id);
    if (!user) {
      return { success: true, data: null };
    }

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to get session user' };
  }
}

/**
 * Check if the currently authenticated user is an admin.
 */
export async function isAdmin(): Promise<ServerActionResponse<boolean>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: true, data: false };
    }

    const user = await UserRepository.findById(session.user.id);
    return { success: true, data: user?.role === UserRole.Admin };
  } catch (error) {
    return { success: false, error: 'Failed to check admin status' };
  }
}
