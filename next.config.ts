import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable static export since we need server-side functionality
  // output: 'export',
  
  // Configure images
  images: {
    unoptimized: true,
  },
  
  // Configure environment variables
  env: {
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || 'your-secret-key-change-in-production',
    NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  },
  
  // Configure server runtime
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
