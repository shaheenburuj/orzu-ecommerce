import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Edge-compatible middleware for route protection.
// Uses next-auth's session token cookie directly (no Node.js deps).
// The full auth module (bcryptjs, jose internals) is only loaded on the server,
// not in the Edge Runtime.

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for next-auth session token in cookies
  const sessionToken =
    request.cookies.get('next-auth.session-token')?.value ??
    request.cookies.get('__Secure-next-auth.session-token')?.value;

  const isLoggedIn = !!sessionToken;

  // Read role from a separate cookie set on login (Edge-safe check)
  // This is a lightweight check — the actual auth verification happens server-side
  const roleCookie = request.cookies.get('next-auth.role')?.value;
  const isAdmin = roleCookie === 'admin';

  // Admin routes — require admin role
  if (pathname.startsWith('/admin')) {
    if (!isLoggedIn) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Account routes — require login
  if (pathname.startsWith('/account') && !isLoggedIn) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Auth routes — redirect to home if already logged in
  if (
    pathname.startsWith('/auth') &&
    isLoggedIn &&
    !pathname.includes('login') &&
    !pathname.includes('register')
  ) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/account/:path*', '/auth/:path*'],
};
