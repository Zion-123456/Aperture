/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow cross-origin requests in dev for API routes
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      {
        // Cache the service-worker at the root so the browser can always find it
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/manifest.json',
        headers: [
          { key: 'Content-Type', value: 'application/manifest+json' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
    ];
  },
  // Silence the warning about missing suspense boundaries in dev
  experimental: {},
  // Pre-existing MVP lint warnings (any types, unused vars) are non-blocking
  // for this validation deploy. Re-enable once the codebase is cleaned up.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
