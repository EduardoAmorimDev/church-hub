/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // why: `next dev` prints server action arguments (passwords) and request
  // URLs, which on these two pages carry the token of an e-mail link.
  logging: {
    serverFunctions: false,
    incomingRequests: { ignore: [/^\/(invite|reset-password)/] }
  },
  transpilePackages: ['@church/ui'],
  turbopack: {
    resolveExtensions: [
      '.web.js',
      '.web.jsx',
      '.web.ts',
      '.web.tsx',
      '.js',
      '.jsx',
      '.ts',
      '.tsx',
      '.json'
    ]
  }
}

export default nextConfig
