import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.e2b.app"],
  poweredByHeader: false,
  compress: true,
  experimental: {
    serverActions: {
      // Pasted screenshots arrive as base64 data URIs (~1.37x file size), so the
      // default 1 MB action body would reject them before validation runs.
      bodySizeLimit: "4mb",
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
  },
};

export default nextConfig;
