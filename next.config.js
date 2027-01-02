/** @type {import('next').NextConfig} */
function getApiOrigin() {
  const configuredOrigin = (
    process.env.STRONGHAUL_API_ORIGIN || process.env.NEXT_PUBLIC_API_URL || ''
  ).trim();

  if (!configuredOrigin) return 'http://localhost:8000';

  let parsedOrigin;
  try {
    parsedOrigin = new URL(configuredOrigin);
  } catch {
    throw new Error('STRONGHAUL_API_ORIGIN must be a valid absolute URL.');
  }

  if (!['http:', 'https:'].includes(parsedOrigin.protocol)) {
    throw new Error('STRONGHAUL_API_ORIGIN must use HTTP or HTTPS.');
  }

  const isExampleHost =
    parsedOrigin.hostname === 'example.com' ||
    parsedOrigin.hostname.endsWith('.example.com') ||
    parsedOrigin.hostname === 'example.org' ||
    parsedOrigin.hostname.endsWith('.example.org') ||
    parsedOrigin.hostname === 'example.net' ||
    parsedOrigin.hostname.endsWith('.example.net');

  if (isExampleHost) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Set STRONGHAUL_API_ORIGIN to the real backend origin in production.');
    }
    console.warn(
      'STRONGHAUL_API_ORIGIN is an example URL; using http://localhost:8000 for local development.',
    );
    return 'http://localhost:8000';
  }

  return configuredOrigin.replace(/\/+$/, '');
}

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  async rewrites() {
    const apiOrigin = getApiOrigin();

    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiOrigin}/api/v1/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
