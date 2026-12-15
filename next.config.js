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
  // Blog posts from the old site still get visits
  async redirects() {
    return [
      {
        source: '/posts/:path*',
        destination: '/work',
        permanent: true,
      },
    ];
  },
  // Configure headers for security and performance
  // async headers() {
  //   return [
  //     {
  //       source: '/(.*)',
  //       headers: [
  //         {
  //           key: 'X-Frame-Options',
  //           value: 'DENY',
  //         },
  //       ],
  //     },
  //   ];
  // },
};

module.exports = nextConfig;
