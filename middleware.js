const API_ORIGIN = 'https://api.eruchi.com.np';
const SITE_ORIGIN = 'https://eruchi.com.np';

const rewriteCookie = (cookie) =>
  cookie.replace(/;\s*Domain=[^;]*/gi, '');

export default async function middleware(request) {
  const incoming = new URL(request.url);
  if (!incoming.pathname.startsWith('/api/')) return;

  const target = new URL(`${incoming.pathname}${incoming.search}`, API_ORIGIN);
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('content-length');
  // Each Vercel deployment has its own host. The API only trusts the live site.
  headers.set('origin', SITE_ORIGIN);

  const method = request.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const upstream = await fetch(target, {
    method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: 'manual',
  });

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');
  responseHeaders.delete('set-cookie');

  const response = new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });

  const cookies = typeof upstream.headers.getSetCookie === 'function'
    ? upstream.headers.getSetCookie()
    : [];
  for (const cookie of cookies) {
    response.headers.append('set-cookie', rewriteCookie(cookie));
  }
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
