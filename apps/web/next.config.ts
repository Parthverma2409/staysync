import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@staysync/shared'],
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/storage/v1/object/**',
      },
    ],
  },
  // Skip prerendering errors for 404 — the dual React (18/19) from
  // react-query-devtools causes useContext null during static generation
  typescript: {
    ignoreBuildErrors: false,
  },
}

export default nextConfig

