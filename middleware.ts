import { NextRequest, NextResponse } from 'next/server';

async function signClientIp(secret: string, timestamp: string, ip: string, method: string, path: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const payload = `${timestamp}\n${ip}\n${method}\n${path}`;
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function middleware(request: NextRequest) {
  const secret = process.env.PROXY_IP_SIGNING_SECRET;
  const clientIp = request.headers.get('x-nf-client-connection-ip')?.trim();

  if (!secret || secret.length < 32 || !clientIp) {
    if (process.env.NODE_ENV === 'production') {
      return new NextResponse('Trusted client IP forwarding is not configured.', { status: 503 });
    }
    return NextResponse.next();
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = await signClientIp(
    secret,
    timestamp,
    clientIp,
    request.method,
    request.nextUrl.pathname,
  );
  const headers = new Headers(request.headers);
  headers.delete('x-forwarded-for');
  headers.delete('x-real-ip');
  headers.delete('x-nf-client-connection-ip');
  headers.set('x-stronghaul-client-ip', clientIp);
  headers.set('x-stronghaul-client-ip-timestamp', timestamp);
  headers.set('x-stronghaul-client-ip-signature', signature);

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/api/v1/:path*'],
};
