/** @type {import('next').NextConfig} */
const nextConfig = {
  // We use plain <img> tags everywhere instead of next/image, so no
  // remotePatterns/domain allowlist is needed for external article images.
  reactStrictMode: true,

  // Stop `next dev` from adding its own text to our AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
