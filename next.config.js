/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next 15.5 generates .next/types/validator.ts with wrong relative
  // imports for src/app on this Windows path (missing the src/ segment).
  typedRoutes: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Enable experimental features if needed
  // experimental: {
  //   turbo: {
  //     rules: {
  //       '*.svg': {
  //         loaders: ['@svgr/webpack'],
  //         as: '*.js',
  //       },
  //     },
  //   },
  // },
  // Configure image domains for external images
  // images: {
  //   domains: ['example.com'],
  // },
  async redirects() {
    return [
      // Blog posts from the old site still get visits
      {
        source: '/posts/:path*',
        destination: '/work',
        permanent: true,
      },
      // Vercel's own address would show a second copy of the site
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'rw-portfolio-ten.vercel.app' }],
        destination: 'https://robotwilliams.com/:path*',
        permanent: true,
      },
    ];
  },
  // Stops other sites from framing this one and browsers from guessing file types
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
