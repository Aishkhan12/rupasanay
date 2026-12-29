/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable React.StrictMode to prevent double-invoked effects/APIs in dev
  // (production rendering is not double-invoked).
  reactStrictMode: false,
  eslint: {
    // Disable ESLint during builds to avoid configuration issues
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig

