import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export default function proxy(request: NextRequest) {
  const token = request.cookies.get('Access_token')?.value;
  const isLoginPage = request.nextUrl.pathname === '/signin';

  // If trying to access protected route without token -> Redirect to login
  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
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
  matcher: ['/((?!_next|api|favicon.ico).*)'],
};
