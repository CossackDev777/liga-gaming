import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const i18nMiddleware = createMiddleware(routing);

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const locale = pathname.split('/')[1] || 'en';
    const token = request.cookies.get('refresh_token')?.value;
    console.log('Token:', token);

    const publicPaths = ['/login', '/_next', '/favicon.ico'];
    if (publicPaths.some((path) => pathname.endsWith(path) || pathname.includes(path))) {
        return NextResponse.next();
    }

    if (!token) {
        return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }

    // run i18n only if authenticated
    const i18nResponse = i18nMiddleware(request);
    if (i18nResponse) return i18nResponse;

    return NextResponse.next();
}

export const config = {
    matcher: ['/', '/(zh|en)/:path*'],
};
