import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, addSecurityHeaders, logSecurityEvent } from '@/lib/security/api-security';

const RATE_LIMITED = [
  { prefix: '/api/data/', key: () => 'mw-data' },
  { prefix: '/api/health', key: () => 'health' },
];

const PROTECTED_API = [
  '/api/collaboration/reviews/create',
  '/api/collaboration/comments/add',
  '/api/collaboration/team/share',
  '/api/admin',
  '/api/admin/',
];

export async function middleware(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const headers = addSecurityHeaders({}, nonce);
  const path = req.nextUrl.pathname;

  // Protect sensitive API endpoints: require an authenticated identity/admin secret
  if (PROTECTED_API.some(p => path === p || (p.endsWith('/') && path.startsWith(p)))) {
    const wantsHtml = (req.headers.get('accept') || '').includes('text/html');
    if (path === '/api/admin' && wantsHtml) {
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      url.search = '?denied=1';
      const redirect = NextResponse.redirect(url);
      Object.entries(headers).forEach(([k, v]) => redirect.headers.set(k, v));
      return redirect;
    }
    const authorized = !!(req.headers.get('x-user-id') || req.headers.get('x-admin-secret') || req.headers.get('authorization'));
    if (!authorized) {
      logSecurityEvent('UNAUTHORIZED_ACCESS', { path }, req);
      return new NextResponse(JSON.stringify({ error: 'Authentication required' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', ...headers },
      });
    }
  }

  // Redirect unauthenticated visitors away from sensitive pages
  if (path === '/admin' || path === '/settings') {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = '?denied=1';
    const redirect = NextResponse.redirect(url);
    Object.entries(headers).forEach(([k, v]) => redirect.headers.set(k, v));
    return redirect;
  }

  for (const rule of RATE_LIMITED) {
    if (path.startsWith(rule.prefix)) {
      const result = rateLimit(req, rule.key(path));
      if (!result.success) {
        logSecurityEvent('RATE_LIMIT_EXCEEDED', { path, resetTime: result.resetTime }, req);
        return new NextResponse(JSON.stringify({ error: 'Rate limit exceeded', resetTime: result.resetTime }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', ...headers },
        });
      }
      break;
    }
  }

  const userAgent = req.headers.get('user-agent') || '';
  if (userAgent.includes('bot') || userAgent.includes('crawler')) {
    logSecurityEvent('SUSPICIOUS_USER_AGENT', { userAgent }, req);
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-nonce', nonce);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
