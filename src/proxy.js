import { resolveRedirect } from './lib/seoPolicy';
import { NextResponse } from 'next/server';

export async function proxy(request) {
  if (!['GET', 'HEAD'].includes(request.method)) return NextResponse.next();
  const base = process.env.LARAVEL_API_BASE_URL?.replace(/\/$/, '');
  if (!base) return NextResponse.next();
  try {
    const response = await fetch(`${base}/api/public/seo/redirects`, { signal: AbortSignal.timeout(2000) });
    if (!response.ok) return NextResponse.next();
    const redirects = await response.json();
    const source = request.nextUrl.pathname.replace(/\/$/, '') || '/';
    const redirect = resolveRedirect(redirects, source);
    if (redirect) {
      const destination = request.nextUrl.clone();
      destination.pathname = redirect.target;
      return NextResponse.redirect(destination, redirect.status);
    }
  } catch { /* Redirect service outages must not take the public site offline. */ }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|opengraph-image|.*\\.).*)'] };
