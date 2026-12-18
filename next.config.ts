import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.68.241.28", "*.local"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bqnclbcogdpbzuvdfevn.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
