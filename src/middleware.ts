import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/server/lib/auth';

export async function middleware(request: NextRequest) {
  const authHeader = request.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : request.cookies.get('sb-access-token')?.value;

  const { pathname } = request.nextUrl;

  const isAppRoute = pathname.startsWith('/app');
  const isTaleRoute = pathname.startsWith('/tale');
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAppRoute || isTaleRoute || isAdminRoute) {
    const session = await getSession(token);

    if (!session.user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (isAdminRoute && session.user.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*', '/tale/:path*', '/admin/:path*'],
};
