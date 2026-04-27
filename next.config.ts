import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // reactStrictMode is intentionally disabled: React Strict Mode's double-invoke
  // of effects in development would mask the race-condition bug in the example
  // form. Candidates may enable it for their own code.
  reactStrictMode: false,

  typescript: {
    ignoreBuildErrors: false,
  },

  eslint: {
    ignoreDuringBuilds: false,
  },

  transpilePackages: ['@mui/material', '@mui/system', '@mui/icons-material'],

  webpack(config) {
    // mongodb optionally requires 'aws4' for AWS authentication — it is not
    // needed here. Stub it out so webpack stops emitting the "can't resolve"
    // warning during development and production builds.
    config.resolve.fallback = {
      ...config.resolve.fallback,
      aws4: false,
    };
    return config;
  },
};

export default nextConfig;
