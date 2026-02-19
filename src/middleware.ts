// middleware.ts (in your root or src folder)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('session_token')?.value;
  const isLoginPage = request.nextUrl.pathname === '/signin';

  // If trying to access protected route without token -> Redirect to login
  if (!token && !isLoginPage) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  // If logged in and trying to go to login page -> Redirect to dashboard
  if (token && isLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// Only run middleware on these paths
export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/signin/:path*', '/login'],
};