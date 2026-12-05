import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Prescription uploads are capped at 5 MB in src/lib/uploads.ts.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
