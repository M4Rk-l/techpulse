/** @type {import('next').NextConfig} */
const nextConfig = {
  // We use plain <img> tags everywhere instead of next/image, so no
  // remotePatterns/domain allowlist is needed for external article images.
  reactStrictMode: true,
};

export default nextConfig;
