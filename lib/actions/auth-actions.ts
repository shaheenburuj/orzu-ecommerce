'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { registerSchema, loginSchema } from '@/lib/validations';
import { registerUser, loginUser } from '@/services/auth-service';
import { signIn, signOut } from '@/lib/auth';
import type { ServerActionResponse } from '@/lib/types';

/**
 * Register a new user account.
 * Validates input with registerSchema, creates the user, and returns
 * the safe user object (without password hash).
 */
export async function registerAction(
  formData: FormData | Record<string, unknown>,
): Promise<
  ServerActionResponse<{
    id: string;
    name: string;
    email: string;
    role: string;
  }>
> {
  try {
    const data =
      formData instanceof FormData
        ? Object.fromEntries(formData.entries())
        : formData;

    const parsed = registerSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e) => e.message).join('; '),
      };
    }

    const result = await registerUser(parsed.data);
    return result as ServerActionResponse<{
      id: string;
      name: string;
      email: string;
      role: string;
    }>;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    return { success: false, error: message };
  }
}

/**
 * Log in an existing user with email and password.
 * Uses NextAuth's server-side signIn to create the session.
 *
 * On success, the caller should redirect the user (e.g. to '/' or '/account').
 */
export async function loginAction(
  formData: FormData | Record<string, unknown>,
): Promise<
  ServerActionResponse<{
    id: string;
    name: string;
    email: string;
    role: string;
  }>
> {
  try {
    const data =
      formData instanceof FormData
        ? Object.fromEntries(formData.entries())
        : formData;

    const parsed = loginSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e) => e.message).join('; '),
      };
    }

    // Attempt to sign in via NextAuth
    const result = await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    if (!result || result.error) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Fetch the user profile
    const userResult = await loginUser(parsed.data);
    if (!userResult.success || !userResult.data) {
      return { success: false, error: 'Failed to retrieve user profile' };
    }

    revalidatePath('/', 'layout');
    return { success: true, data: userResult.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    return { success: false, error: message };
  }
}

/**
 * Log out the currently authenticated user.
 * Destroys the NextAuth session and redirects to the home page.
 */
export async function logoutAction(): Promise<void> {
  await signOut({ redirect: false });
  revalidatePath('/', 'layout');
  redirect('/');
}
