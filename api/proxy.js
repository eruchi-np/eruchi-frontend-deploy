const API_ORIGIN = 'https://api.eruchi.com.np';
const SITE_ORIGIN = 'https://eruchi.com.np';

const rewriteCookie = (cookie) =>
  cookie.replace(/;\s*Domain=[^;]*/gi, '');

const targetFor = (request) => {
  const incoming = new URL(request.url);
  let path = '';
  if (incoming.pathname === '/api/proxy' || incoming.pathname === '/api/proxy/') {
    path = incoming.searchParams.getAll('rest').join('/');
    incoming.searchParams.delete('rest');
  } else if (incoming.pathname.startsWith('/api/')) {
    path = incoming.pathname.slice('/api/'.length);
  }
  const search = incoming.searchParams.toString();
  return new URL(`/api/${path}${search ? `?${search}` : ''}`, API_ORIGIN);
};

const proxy = async (request) => {
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('content-length');
  headers.set('origin', SITE_ORIGIN);

  const method = request.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const upstream = await fetch(targetFor(request), {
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
};

export default { fetch: proxy };
