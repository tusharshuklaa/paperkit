import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@repo/document-engine', '@repo/ui', '@repo/platform-shell'],
};

export default nextConfig;
